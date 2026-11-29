import { guideArticles } from "../content/guide.ts";
import { siteOrigin } from "./seo.ts";

export const publicPaths = [
  "/",
  "/features",
  "/how-it-works",
  "/guide",
  "/faq",
  "/download",
  "/about",
  "/privacy",
  "/security",
  "/support",
  "/contact",
  "/changelog",
  "/roadmap",
  "/site-info",
  ...guideArticles.map((article) => `/guide/${article.slug}`),
];

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;");
}

/** Server-owned endpoints share the same explicit origin as page metadata. */
export function discoveryResponse(request: Request, origin = siteOrigin): Response | undefined {
  const path = new URL(request.url).pathname;
  if (path !== "/robots.txt" && path !== "/sitemap.xml") return undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  const head = request.method === "HEAD";
  if (path === "/robots.txt") {
    const body = origin
      ? [
          "User-agent: *\nAllow: /",
          "User-agent: OAI-SearchBot\nAllow: /",
          "User-agent: GPTBot\nDisallow: /",
          `Sitemap: ${origin}/sitemap.xml\n`,
        ].join("\n\n")
      : "User-agent: *\nDisallow: /\n";
    return new Response(head ? null : body, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (!origin) {
    return new Response(head ? null : "Set VITE_SITE_URL and rebuild to enable the sitemap.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex",
        "Cache-Control": "no-store",
      },
    });
  }
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicPaths.map((path) => `  <url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`).join("\n")}\n</urlset>\n`;
  return new Response(head ? null : body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
