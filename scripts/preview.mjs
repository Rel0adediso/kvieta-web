// Local preview of the existing Cloudflare-module build using Node's Web APIs.
// This avoids the upstream Vite preview looking for the missing dist/server/server.js.
import { createServer } from "node:http";
import { readFile, realpath, stat, readdir } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { localDatabase } from "./local-database.mjs";
import { mkdir } from "node:fs/promises";
import { Readable } from "node:stream";

const publicDir = await realpath(new URL("../.output/public", import.meta.url));
const { default: app } = await import("../.output/server/index.mjs");
if (typeof app.fetch !== "function")
  throw new Error("Run npm run build with the default Cloudflare preset before previewing.");
const portFlag = process.argv.indexOf("--port");
const port = Number(portFlag < 0 ? 4173 : process.argv[portFlag + 1]);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid preview port.");
const origin = `http://127.0.0.1:${port}`;
const dashboard = process.argv.includes("--dashboard");
let database;
if (dashboard) {
  await mkdir(new URL("../.local-dashboard/", import.meta.url), { recursive: true });
  database = localDatabase(
    fileURLToPath(new URL("../.local-dashboard/inbox.sqlite", import.meta.url)),
  );
  const migrationDir = new URL("../migrations/", import.meta.url);
  for (const file of (await readdir(migrationDir)).filter((name) => name.endsWith(".sql")).sort())
    database.exec(await readFile(new URL(file, migrationDir), "utf8"));
}
async function bindings() {
  if (!dashboard) return {};
  let secrets = {};
  try {
    secrets = JSON.parse(
      await readFile(new URL("../.dashboard-secrets.local", import.meta.url), "utf8"),
    );
  } catch {}
  return { ...secrets, INBOX_DB: database, LOCAL_PREVIEW: "true" };
}
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
};

async function asset(request) {
  if (request.method !== "GET" && request.method !== "HEAD") return undefined;
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url).pathname);
  } catch {
    return undefined;
  }
  if (pathname.includes("\0")) return undefined;
  const candidate = resolve(publicDir, `.${pathname}`);
  if (!candidate.startsWith(publicDir + sep)) return undefined;
  try {
    const actual = await realpath(candidate);
    if (!actual.startsWith(publicDir + sep) || !(await stat(actual)).isFile()) return undefined;
    const body = request.method === "HEAD" ? null : await readFile(actual);
    return new Response(body, {
      headers: {
        "Content-Type": types[extname(actual)] ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return undefined;
    throw error;
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", origin);
    // The preview is read-only; do not forward arbitrary request bodies to the build.
    if (
      req.method !== "GET" &&
      req.method !== "HEAD" &&
      !(dashboard && req.method === "POST" && url.pathname.startsWith("/api/admin/"))
    ) {
      res.writeHead(405, { Allow: "GET, HEAD" });
      res.end();
      return;
    }
    const bodyChunks = [];
    let bodySize = 0;
    if (req.method === "POST")
      for await (const chunk of req) {
        bodySize += chunk.length;
        if (bodySize > 100000) {
          res.writeHead(413);
          res.end();
          return;
        }
        bodyChunks.push(chunk);
      }
    const request = new Request(url, {
      ...(bodyChunks.length ? { body: Buffer.concat(bodyChunks) } : {}),
      method: req.method,
      headers: new Headers(
        Object.entries(req.headers).flatMap(([name, value]) =>
          value === undefined ? [] : [[name, Array.isArray(value) ? value.join(", ") : value]],
        ),
      ),
    });
    const response =
      (await asset(request)) ??
      (await app.fetch(request, await bindings(), {
        waitUntil(promise) {
          Promise.resolve(promise).catch(console.error);
        },
      }));
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (!response.body || req.method === "HEAD") res.end();
    else
      Readable.fromWeb(response.body)
        .on("error", () => res.destroy())
        .pipe(res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent)
      res.writeHead(500, { "Content-Type": "text/plain", "X-Robots-Tag": "noindex" });
    res.end("The preview could not render this page.");
  }
});
server.listen(port, "127.0.0.1", () => console.log(`Kvieta production preview: ${origin}/`));
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
process.on("SIGINT", () => server.close());
process.on("SIGTERM", () => server.close());
