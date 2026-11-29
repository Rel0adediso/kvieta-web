import { mobileReleaseConfig, releaseConfig } from "./site.ts";

type Release = {
  version: string;
  downloadUrl: string;
  releasePageUrl: string;
  publishedAt?: string;
  checked: boolean;
};
const fallback: Release = { ...releaseConfig, checked: false };
let cached: { until: number; value: Release } | undefined;
export function selectRelease(data: unknown): Release | undefined {
  if (!Array.isArray(data)) return;
  for (const item of [...data].sort(
    (a, b) => Date.parse(b.published_at ?? "") - Date.parse(a.published_at ?? ""),
  )) {
    if (
      item.draft ||
      !item.published_at ||
      !Array.isArray(item.assets) ||
      typeof item.tag_name !== "string" ||
      /^stable-\d+\.\d+\.\d+$/i.test(item.tag_name)
    )
      continue;
    const asset = item.assets.find(
      (a: { name?: string; browser_download_url?: string }) =>
        typeof a.name === "string" &&
        /^Kvieta.*Setup.*\.exe$/i.test(a.name) &&
        typeof a.browser_download_url === "string" &&
        a.browser_download_url
          .toLowerCase()
          .startsWith("https://github.com/rel0adediso/kvieta-app/releases/download/"),
    );
    if (
      !asset ||
      typeof item.html_url !== "string" ||
      !item.html_url
        .toLowerCase()
        .startsWith("https://github.com/rel0adediso/kvieta-app/releases/tag/")
    )
      continue;
    return {
      version: item.tag_name
        .replace(/^kvieta-/i, "")
        .replace(/-/g, " ")
        .replace(/^alpha/i, "Alpha"),
      downloadUrl: asset.browser_download_url,
      releasePageUrl: item.html_url,
      publishedAt: item.published_at,
      checked: true,
    };
  }
  return undefined;
}
export async function latestRelease(): Promise<Release> {
  if (cached && cached.until > Date.now()) return cached.value;
  try {
    const response = await fetch(
      "https://api.github.com/repos/Rel0adediso/kvieta-app/releases?per_page=20",
      {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "Kvieta-Website" },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!response.ok) throw new Error("release unavailable");
    const value = selectRelease(await response.json());
    if (!value) throw new Error("no installer");
    cached = { until: Date.now() + 300000, value };
    return value;
  } catch {
    const value = cached ? { ...cached.value, checked: false } : fallback;
    cached = { until: Date.now() + 60000, value };
    return value;
  }
}
export async function releaseResponse(request: Request) {
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const release = await latestRelease();
  if (new URL(request.url).pathname.endsWith("/download"))
    return new Response(null, {
      status: 302,
      headers: { Location: release.downloadUrl, "Cache-Control": "no-store" },
    });
  return Response.json(release, {
    headers: { "Cache-Control": release.checked ? "public, max-age=300" : "no-store" },
  });
}

let cachedMobile: { until: number; downloadUrl: string; version: string } | undefined;
const mobileRepository = "https://github.com/Rel0adediso/kvieta-mobile";

export function selectMobileRelease(
  data: unknown,
): { downloadUrl: string; version: string } | undefined {
  if (!data || typeof data !== "object") return;
  const release = data as { tag_name?: unknown; assets?: unknown };
  const tag = release.tag_name;
  if (typeof tag !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(tag)) return;
  if (!Array.isArray(release.assets)) return;
  for (const asset of release.assets) {
    if (!asset || typeof asset !== "object") continue;
    const { name, browser_download_url: downloadUrl } = asset as {
      name?: unknown;
      browser_download_url?: unknown;
    };
    if (typeof name !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}\.apk$/.test(name)) continue;
    if (typeof downloadUrl !== "string") continue;
    const url = URL.parse(downloadUrl);
    if (
      !url ||
      url.origin !== "https://github.com" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      continue;
    const [, owner, repo, releases, download, assetTag, filename, ...rest] =
      url.pathname.split("/");
    if (
      owner?.toLowerCase() === "rel0adediso" &&
      repo?.toLowerCase() === "kvieta-mobile" &&
      releases === "releases" &&
      download === "download" &&
      assetTag === tag &&
      filename === name &&
      rest.length === 0
    )
      return { downloadUrl: url.href, version: tag };
  }
  return undefined;
}

export async function latestMobileRelease(): Promise<{ downloadUrl: string; version: string }> {
  if (cachedMobile && cachedMobile.until > Date.now()) return cachedMobile;
  try {
    const response = await fetch(
      "https://api.github.com/repos/Rel0adediso/kvieta-mobile/releases/latest",
      {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "Kvieta-Website" },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!response.ok) throw new Error("mobile release unavailable");
    const release = selectMobileRelease(await response.json());
    if (!release) throw new Error("no trusted Android release");
    cachedMobile = { until: Date.now() + 300000, ...release };
    return cachedMobile;
  } catch {
    const fallbackMobile = {
      ...(cachedMobile ?? {
        downloadUrl: `${mobileRepository}/releases/latest/download/app-release.apk`,
        version: mobileReleaseConfig.tag,
      }),
      until: Date.now() + 60000,
    };
    cachedMobile = fallbackMobile;
    return fallbackMobile;
  }
}

export async function mobileReleaseDownloadResponse(request: Request): Promise<Response> {
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });

  const release = await latestMobileRelease();

  if (request.method === "HEAD") {
    return new Response(null, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": `attachment; filename="kvieta-mobile-${release.version}.apk"`,
        "Cache-Control": "public, max-age=300",
      },
    });
  }

  return new Response(null, {
    status: 302,
    headers: { Location: release.downloadUrl, "Cache-Control": "no-store" },
  });
}
