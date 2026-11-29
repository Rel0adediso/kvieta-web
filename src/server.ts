import { adminResponse } from "./lib/admin/handler";
import { privateHeaders } from "./lib/admin/auth";
import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { discoveryResponse } from "./lib/discovery";
import { contactResponse, type ContactEnv } from "./lib/contact-handler";
import { releaseResponse, mobileReleaseDownloadResponse } from "./lib/releases";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      const host = url.hostname.toLowerCase();
      if (!["kvieta.app", "www.kvieta.app", "localhost", "127.0.0.1", "[::1]"].includes(host)) {
        return new Response(null, {
          status: 421,
          headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
        });
      }
      if (url.pathname === "/api/release" || url.pathname === "/api/release/download")
        return releaseResponse(request);
      if (
        url.pathname === "/api/mobile/download" ||
        url.pathname === "/api/release/mobile/download"
      )
        return mobileReleaseDownloadResponse(request);
      if (url.pathname.startsWith("/api/admin/") || url.pathname === "/api/contact") {
        const runtime = (request as Request & { runtime?: { cloudflare?: { env?: ContactEnv } } })
          .runtime;
        const bindings = runtime?.cloudflare?.env ?? (env as ContactEnv) ?? {};
        return url.pathname.startsWith("/api/admin/")
          ? adminResponse(request, bindings)
          : contactResponse(request, bindings);
      }
      if (host === "www.kvieta.app") {
        return Response.redirect(`https://kvieta.app${url.pathname}${url.search}`, 308);
      }
      const discovery = discoveryResponse(request);
      if (discovery) return discovery;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      if (url.pathname === "/dashboard" || url.pathname.startsWith("/dashboard/"))
        return new Response(normalized.body, {
          status: normalized.status,
          headers: { ...Object.fromEntries(normalized.headers), ...privateHeaders },
        });
      if (normalized.status < 400) return normalized;
      const headers = new Headers(normalized.headers);
      headers.set("X-Robots-Tag", "noindex");
      headers.set("Cache-Control", "no-store");
      return new Response(normalized.body, {
        status: normalized.status,
        statusText: normalized.statusText,
        headers,
      });
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "X-Robots-Tag": "noindex",
          "Cache-Control": "no-store",
        },
      });
    }
  },
};
