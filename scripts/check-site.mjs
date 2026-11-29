import assert from "node:assert/strict";
import { publicPaths } from "../src/lib/discovery.ts";

const origin = process.argv[2] ?? "http://127.0.0.1:4173";
let checked = 0;
for (const path of publicPaths) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
  const html = await response.text();
  assert.match(html, /<html lang="en"/, path);
  assert.match(html, /<title>[^<]+<\/title>/, path);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `${path}: expected one H1`);
  assert.match(html, /<header\b/, `${path}: header`);
  assert.match(html, /<footer\b/, `${path}: footer`);
  if (path === "/download") assert.ok(html.includes("/api/release/download"));
  for (const [, target] of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (/\.(css|js|png|svg|ico|webp)$/.test(target)) continue;
    assert.ok(
      publicPaths.includes(target) ||
        target === "/info" ||
        target === "/api/release/download" ||
        target === "/api/mobile/download",
      `${path}: unknown internal link ${target}`,
    );
  }
  checked++;
}
for (const path of ["/404", "/not-a-real-page", "/guide/not-a-real-article"]) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 404, path);
  assert.equal(response.headers.get("x-robots-tag"), "noindex", path);
  const html = await response.text();
  assert.match(html, /name="robots" content="noindex"/, path);
  assert.match(html, /<title>[^<]*not found[^<]*<\/title>/i, `${path}: error-specific title`);
  assert.match(html, /<header\b/, path);
  assert.match(html, /<footer\b/, path);
  checked++;
}
const redirect = await fetch(new URL("/info", origin), { redirect: "manual" });
assert.ok([301, 302, 307, 308].includes(redirect.status));
assert.equal(redirect.headers.get("location"), "/about");
for (const path of ["/kvieta-mark.svg", "/favicon.png", "/og.png"]) {
  const response = await fetch(new URL(path, origin));
  assert.equal(response.status, 200, path);
  assert.ok((await response.arrayBuffer()).byteLength > 100, path);
}
const robots = await fetch(new URL("/robots.txt", origin));
assert.equal(robots.status, 200);
console.log(
  `PASS: ${checked} pages, internal links, release download, redirects, branding assets and robots.txt.`,
);
