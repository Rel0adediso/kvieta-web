import assert from "node:assert/strict";
import { test } from "node:test";
import { contactResponse, type ContactEnv } from "../src/lib/contact-handler.ts";
import { selectMobileRelease, selectRelease } from "../src/lib/releases.ts";
const png =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jFz0AAAAASUVORK5CYII=";
const body = {
  name: "Test",
  email: "test@example.com",
  message: "A test message for attachment validation.",
  topic: "bug",
};
const request = (data: unknown) =>
  new Request("https://kvieta.app/api/contact", {
    method: "POST",
    headers: {
      origin: "https://kvieta.app",
      "content-type": "application/json",
      "cf-connecting-ip": "192.0.2.1",
    },
    body: JSON.stringify(data),
  });
test("form sends optional PNG attachment and keeps sender reply address", async () => {
  let sent: Parameters<NonNullable<ContactEnv["SUPPORT_MAIL"]>["send"]>[0] | undefined;
  const env: ContactEnv = {
    SUPPORT_TO: "owner@example.com",
    SUPPORT_EMAIL_ACTIVE: "true",
    SUPPORT_RATE_LIMIT: { limit: async () => ({ success: true }) },
    SUPPORT_MAIL: {
      send: async (m) => {
        sent = m;
      },
    },
  };
  assert.equal(
    (
      await contactResponse(
        request({ ...body, screenshot: { content: png, type: "image/png" } }),
        env,
      )
    ).status,
    200,
  );
  assert.equal(sent!.replyTo, body.email);
  assert.equal(sent!.attachments![0].content, png);
  assert.equal(sent.attachments[0].filename, "screenshot.png");
  assert.equal((await contactResponse(request(body), env)).status, 200);
  assert.equal(sent!.attachments, undefined);
  for (const screenshot of [
    { content: png, type: "image/jpeg" },
    { content: "not_base64", type: "image/png" },
    { content: png, type: "image/svg+xml" },
    null,
  ])
    assert.equal((await contactResponse(request({ ...body, screenshot }), env)).status, 400);
  assert.equal(
    (
      await contactResponse(
        request({
          ...body,
          screenshot: {
            content: Buffer.alloc(2 * 1024 * 1024 + 1).toString("base64"),
            type: "image/png",
          },
        }),
        env,
      )
    ).status,
    413,
  );
  env.SUPPORT_RATE_LIMIT!.limit = async () => ({ success: false });
  assert.equal((await contactResponse(request(body), env)).status, 429);
  env.SUPPORT_RATE_LIMIT!.limit = async () => ({ success: true });
  env.SUPPORT_MAIL!.send = async () => {
    throw Error("private provider details");
  };
  const failure = await contactResponse(request(body), env);
  assert.equal(failure.status, 502);
  assert.equal((await failure.text()).includes("private"), false);
});
const release = (tag: string, date: string) => ({
  tag_name: tag,
  published_at: date,
  prerelease: true,
  draft: false,
  html_url: "https://github.com/Rel0adediso/Kvieta-app/releases/tag/" + tag,
  assets: [
    {
      name: "Kvieta-Setup-" + tag + ".exe",
      browser_download_url:
        "https://github.com/Rel0adediso/Kvieta-app/releases/download/" + tag + "/Kvieta-Setup.exe",
    },
  ],
});
test("newest published installer wins, prereleases and canonical repo case supported", () => {
  const old = release("kvieta-alpha-4.2", "2026-09-01"),
    next = release("kvieta-alpha-4.3", "2026-09-11");
  assert.equal(selectRelease([old, next])?.version, "Alpha 4.3");
  assert.equal(selectRelease([{ ...next, draft: true }, old])?.version, "Alpha 4.2");
  assert.equal(selectRelease([{ ...next, assets: [] }, old])?.version, "Alpha 4.2");
  next.assets[0]!.browser_download_url = "https://evil.example/installer.exe";
  assert.equal(selectRelease([next]), undefined);
  assert.equal(selectRelease({}), undefined);
});

test("Windows downloads select the public release instead of feed-only assets", () => {
  const publicRelease = { ...release("v1.0.0", "2026-11-27"), prerelease: false };
  const feedRelease = release("stable-7.0.2", "2026-11-28");
  assert.equal(selectRelease([feedRelease, publicRelease])?.version, "v1.0.0");
});

test("contact rate limit rejects before consuming the request body", async () => {
  const submitted = request(body);
  const response = await contactResponse(submitted, {
    SUPPORT_TO: "owner@example.com",
    SUPPORT_EMAIL_ACTIVE: "true",
    SUPPORT_RATE_LIMIT: { limit: async () => ({ success: false }) },
    SUPPORT_MAIL: { send: async () => assert.fail("Mail must not be sent") },
  });
  assert.equal(response.status, 429);
  assert.equal(submitted.bodyUsed, false);
});

test("mobile download accepts APKs belonging to the current tag in the official repository", () => {
  const tag = "alpha-1.3";
  const downloadUrl = `https://github.com/Rel0adediso/kvieta-mobile/releases/download/${tag}/app-release.apk`;
  const assets = [{ name: "app-release.apk", browser_download_url: downloadUrl }];
  assert.deepEqual(selectMobileRelease({ tag_name: tag, assets }), { version: tag, downloadUrl });
  assert.equal(selectMobileRelease({ tag_name: "alpha-1.2", assets }), undefined);
  assert.equal(selectMobileRelease({ tag_name: "alpha/1.3", assets }), undefined);
  assert.equal(
    selectMobileRelease({
      tag_name: tag,
      assets: [
        { ...assets[0], browser_download_url: downloadUrl.replace("kvieta-mobile", "other") },
      ],
    }),
    undefined,
  );
});
