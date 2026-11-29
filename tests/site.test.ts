import assert from "node:assert/strict";
import test from "node:test";
import { absoluteUrl, normalizeSiteOrigin, pageHead } from "../src/lib/seo.ts";
import { discoveryResponse, publicPaths } from "../src/lib/discovery.ts";
import { releaseConfig, links } from "../src/lib/site.ts";
import { guideArticles } from "../src/content/guide.ts";
import { featureGroups } from "../src/content/features.ts";

test("metadata omits unknown origins instead of publishing invented canonical URLs", () => {
  assert.equal(normalizeSiteOrigin(""), undefined);
  const head = pageHead({ title: "Download", description: "Windows", path: "/download" });
  assert.deepEqual(head.links, []);
  assert.equal(
    head.meta.some((item) => "property" in item && item.property === "og:url"),
    false,
  );
});

test("production metadata uses a validated HTTPS origin", () => {
  const origin = normalizeSiteOrigin("https://kvieta.example/");
  assert.equal(origin, "https://kvieta.example");
  assert.equal(
    absoluteUrl("/guide/getting-started", origin),
    "https://kvieta.example/guide/getting-started",
  );
  const head = pageHead({ title: "Guide", description: "Start", path: "/guide" }, origin);
  assert.equal(head.links[0]?.href, "https://kvieta.example/guide");
  for (const invalid of [
    "javascript:alert(1)",
    "http://kvieta.example",
    "https://user:password@kvieta.example",
    "https://kvieta.example/path",
    "https://kvieta.example?secret=x",
    "https://kvieta.example/#x",
  ]) {
    assert.throws(() => normalizeSiteOrigin(invalid));
  }
  assert.throws(() => absoluteUrl("//other.example/", origin));
  assert.equal(normalizeSiteOrigin("http://127.0.0.1:8080"), "http://127.0.0.1:8080");
});

test("sitemap lists real articles and ignores untrusted incoming host headers", async () => {
  const response = discoveryResponse(
    new Request("https://untrusted.example/sitemap.xml", {
      headers: { "x-forwarded-host": "another-untrusted.example" },
    }),
    "https://kvieta.example",
  );
  assert.equal(response?.status, 200);
  const xml = await response!.text();
  assert.ok(!xml.includes("untrusted.example"));
  assert.ok(!xml.includes("/404"));
  assert.ok(!xml.includes("/info<"));
  for (const article of guideArticles) assert.ok(xml.includes(`/guide/${article.slug}</loc>`));
  assert.equal(new Set(publicPaths).size, publicPaths.length);
});

test("unconfigured preview stays out of discovery and method handling is explicit", async () => {
  const sitemap = discoveryResponse(new Request("http://localhost/sitemap.xml"));
  assert.equal(sitemap?.status, 503);
  assert.equal(sitemap?.headers.get("x-robots-tag"), "noindex");
  const robots = discoveryResponse(new Request("http://localhost/robots.txt"));
  assert.equal(await robots?.text(), "User-agent: *\nDisallow: /\n");
  const liveRobots = discoveryResponse(
    new Request("http://localhost/robots.txt"),
    "https://kvieta.example",
  );
  const liveRules = await liveRobots!.text();
  assert.ok(liveRules.includes("User-agent: OAI-SearchBot\nAllow: /\n\n"));
  assert.ok(liveRules.includes("User-agent: GPTBot\nDisallow: /\n\n"));
  assert.ok(liveRules.includes("Sitemap: https://kvieta.example/sitemap.xml"));
  const head = discoveryResponse(
    new Request("http://localhost/sitemap.xml", { method: "HEAD" }),
    "https://kvieta.example",
  );
  assert.equal(head?.status, 200);
  assert.equal(await head?.text(), "");
  assert.equal(
    discoveryResponse(new Request("http://localhost/sitemap.xml", { method: "POST" }))?.status,
    405,
  );
  assert.equal(discoveryResponse(new Request("http://localhost/features")), undefined);
});

test("release assets and feature-guide links stay internally consistent", () => {
  const tag = releaseConfig.version;
  assert.ok(releaseConfig.releasePageUrl.endsWith(`/tag/${tag}`));
  assert.ok(releaseConfig.downloadUrl.includes(`/download/${tag}/`));
  assert.ok(
    releaseConfig.downloadUrl.endsWith(
      `Kvieta-Setup-${releaseConfig.version.replaceAll(" ", "-")}.exe`,
    ),
  );
  assert.ok(links.contributing.endsWith("/.github/CONTRIBUTING.md"));
  const slugs = new Set(guideArticles.map((article) => article.slug));
  assert.equal(slugs.size, guideArticles.length);
  for (const feature of featureGroups) assert.ok(slugs.has(feature.guideSlug), feature.guideSlug);
});
