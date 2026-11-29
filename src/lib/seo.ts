/** Public build-time configuration. Never infer canonical URLs from request headers. */
export function normalizeSiteOrigin(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  const url = new URL(value.trim());
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" && !(local && url.protocol === "http:"))
  ) {
    throw new Error("VITE_SITE_URL must be an HTTPS origin (HTTP is allowed for localhost).");
  }
  if (url.pathname !== "/" || url.search || url.hash) {
    throw new Error(
      "VITE_SITE_URL must contain only the site origin, without a path, query or fragment.",
    );
  }
  return url.origin;
}

export const siteOrigin = normalizeSiteOrigin(import.meta.env?.["VITE_SITE_URL"]);

export function absoluteUrl(path: string, origin = siteOrigin): string | undefined {
  if (!path.startsWith("/") || path.startsWith("//")) throw new Error("Expected a local path.");
  return origin ? new URL(path, origin).href : undefined;
}

export function pageHead(
  {
    title,
    description,
    path,
    type = "website",
  }: {
    title: string;
    description: string;
    path: string;
    type?: "website" | "article";
  },
  origin = siteOrigin,
) {
  const url = absoluteUrl(path, origin);
  const image = absoluteUrl("/og.png", origin);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(url ? [{ property: "og:url", content: url }] : []),
      ...(image
        ? [
            { property: "og:image", content: image },
            { property: "og:image:type", content: "image/png" },
            { property: "og:image:width", content: "1732" },
            { property: "og:image:height", content: "908" },
            {
              property: "og:image:alt",
              content: "Kvieta. All in good time. Calm screen time for Windows.",
            },
            { name: "twitter:image", content: image },
            {
              name: "twitter:image:alt",
              content: "Kvieta. All in good time. Calm screen time for Windows.",
            },
          ]
        : []),
    ],
    links: url ? [{ rel: "canonical", href: url }] : [],
  };
}
