import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { localDatabase } from "../scripts/local-database.mjs";
import { randomToken, passwordHash, verifyPassword, seal, open } from "../src/lib/admin/crypto.ts";
import { adminResponse } from "../src/lib/admin/handler.ts";
import { receive } from "../src/lib/admin/store.ts";
import { contactResponse } from "../src/lib/contact-handler.ts";
import type { AdminEnv } from "../src/lib/admin/types.ts";
import { classifySupport, saveAiReview } from "../src/lib/ai-support.ts";
const schema = ["0001_inbox.sql", "0002_ai_triage.sql"]
  .map((name) => readFileSync(new URL("../migrations/" + name, import.meta.url), "utf8"))
  .join("\n");
const png =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jFz0AAAAASUVORK5CYII=";
const req = (path: string, body?: unknown, cookie = "", origin = "https://kvieta.app") =>
  new Request("https://kvieta.app/api/admin" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      cookie,
      origin,
      "content-type": "application/json",
      "cf-connecting-ip": "192.0.2.10",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
async function fixture() {
  const db = localDatabase();
  db.exec(schema);
  const password = randomToken();
  const env: AdminEnv = {
    INBOX_DB: db,
    INBOX_ENCRYPTION_KEY: randomToken(),
    ADMIN_PASSWORD_HASH: await passwordHash(password),
    ADMIN_RATE_LIMIT: { limit: async () => ({ success: true }) },
    RESEND_API_KEY: "test-only",
  };
  return { db, env, password };
}
test("password verification and authenticated encryption reject tampering", async () => {
  const hash = await passwordHash("a twelve char password");
  assert.equal(await verifyPassword("a twelve char password", hash), true);
  assert.equal(await verifyPassword("incorrect", hash), false);
  const key = randomToken(),
    cipher = await seal({ secret: "private text" }, key, "record-1");
  assert.equal(cipher.includes("private text"), false);
  assert.deepEqual(await open(cipher, key, "record-1"), { secret: "private text" });
  await assert.rejects(() => open(cipher, key, "record-2"));
  await assert.rejects(() => open(cipher, randomToken(), "record-1"));
});
test("authentication gates every inbox route; encrypted storage, CSRF and revocation", async () => {
  const { db, env, password } = await fixture();
  try {
    const id = await receive(
      env,
      { name: "Private Name", email: "private@example.com", subject: "Private subject" },
      "bug",
      "support@kvieta.app",
      {
        text: "Private message",
        attachments: [{ content: png, type: "image/png", filename: "screen.png" }],
      },
    );
    for (const path of [
      "/session",
      "/threads",
      "/threads/" + id,
      "/threads/" + id + "/attachment/" + crypto.randomUUID() + "/0",
    ]) {
      const response = await adminResponse(req(path), env);
      assert.equal(response.status, 401);
      assert.equal(response.headers.get("cache-control"), "no-store, private");
      assert.equal((await response.text()).includes("Private"), false);
    }
    assert.equal((await adminResponse(req("/login", { password: "incorrect" }), env)).status, 401);
    assert.equal(
      (await adminResponse(req("/login", { password }, "", "https://evil.example"), env)).status,
      403,
    );
    const logged = await adminResponse(req("/login", { password }), env);
    assert.equal(logged.status, 200);
    const cookie = logged.headers.get("set-cookie")!;
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /SameSite=Strict/);
    const raw = await db.prepare("SELECT participant FROM inbox_threads").first();
    assert.equal(raw.participant.includes("private@example.com"), false);
    const list = await (await adminResponse(req("/threads", undefined, cookie), env)).json();
    assert.equal(list.threads[0].email, "private@example.com");
    const detail = await (
      await adminResponse(req("/threads/" + id, undefined, cookie), env)
    ).json();
    assert.equal(detail.messages[0].text, "Private message");
    assert.equal(JSON.stringify(detail).includes(png), false);
    const download = await adminResponse(
      req(detail.messages[0].attachments[0].url.replace("/api/admin", ""), undefined, cookie),
      env,
    );
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("content-type"), "image/png");
    assert.equal(
      (
        await adminResponse(
          req("/threads/" + id + "/update", { status: "resolved" }, cookie, "https://evil.example"),
          env,
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await adminResponse(
          req("/threads/" + id + "/draft", { text: "Private draft" }, cookie),
          env,
        )
      ).status,
      200,
    );
    assert.equal(
      (await db.prepare("SELECT ciphertext FROM inbox_drafts").first()).ciphertext.includes(
        "Private draft",
      ),
      false,
    );
    assert.equal((await adminResponse(req("/logout", {}, cookie), env)).status, 200);
    assert.equal((await adminResponse(req("/threads", undefined, cookie), env)).status, 401);
  } finally {
    db.close();
  }
});
test("server rate limit persists and expired sessions fail closed", async () => {
  const { db, env, password } = await fixture();
  try {
    for (let i = 0; i < 20; i++)
      assert.equal((await adminResponse(req("/login", { password: "bad" }), env)).status, 401);
    assert.equal((await adminResponse(req("/login", { password }), env)).status, 429);
    db.exec("DELETE FROM admin_login_attempts");
    const logged = await adminResponse(req("/login", { password }), env),
      cookie = logged.headers.get("set-cookie")!;
    db.exec("UPDATE admin_sessions SET last_seen=0");
    assert.equal((await adminResponse(req("/threads", undefined, cookie), env)).status, 401);
  } finally {
    db.close();
  }
});
test("reply recipient stays server-owned and repeated delivery uses one idempotency key", async () => {
  const { db, env, password } = await fixture();
  const nativeFetch = globalThis.fetch;
  try {
    const id = await receive(
      env,
      { name: "Tester", email: "visitor@example.com", subject: "Help" },
      "bug",
      "support@kvieta.app",
      { text: "Hello there" },
    );
    const logged = await adminResponse(req("/login", { password }), env),
      cookie = logged.headers.get("set-cookie")!;
    let calls = 0;
    globalThis.fetch = async (input, options) => {
      assert.equal(input, "https://api.resend.com/emails");
      const body = JSON.parse(String(options?.body));
      assert.deepEqual(body.to, ["visitor@example.com"]);
      assert.equal(body.from, "Kvieta <support@kvieta.app>");
      calls++;
      return Response.json({ id: "provider-test" });
    };
    const requestId = crypto.randomUUID();
    const data = { text: "Our response", requestId, to: "attacker@example.com" };
    assert.equal(
      (await adminResponse(req("/threads/" + id + "/reply", data, cookie), env)).status,
      200,
    );
    assert.equal(
      (await adminResponse(req("/threads/" + id + "/reply", data, cookie), env)).status,
      200,
    );
    assert.equal(calls, 1);
    assert.equal(
      (await db.prepare("SELECT state FROM inbox_messages WHERE id=?").bind(requestId).first())
        .state,
      "sent",
    );
    const failedId = crypto.randomUUID();
    globalThis.fetch = async () => {
      throw Error("network");
    };
    assert.equal(
      (
        await adminResponse(
          req("/threads/" + id + "/reply", { text: "Retry safely", requestId: failedId }, cookie),
          env,
        )
      ).status,
      502,
    );
    assert.equal(
      (await db.prepare("SELECT state FROM inbox_messages WHERE id=?").bind(failedId).first())
        .state,
      "unknown",
    );
  } finally {
    globalThis.fetch = nativeFetch;
    db.close();
  }
});
test("form remains recorded if notification delivery fails", async () => {
  const { db, env } = await fixture();
  try {
    const response = await contactResponse(
      new Request("https://kvieta.app/api/contact", {
        method: "POST",
        headers: {
          origin: "https://kvieta.app",
          "content-type": "application/json",
          "cf-connecting-ip": "192.0.2.20",
        },
        body: JSON.stringify({
          name: "Test",
          email: "test@example.com",
          message: "Message should be retained",
          topic: "contact",
        }),
      }),
      {
        ...env,
        SUPPORT_TO: "owner@example.com",
        SUPPORT_EMAIL_ACTIVE: "true",
        SUPPORT_RATE_LIMIT: { limit: async () => ({ success: true }) },
        SUPPORT_MAIL: {
          send: async () => {
            throw Error("notification failed");
          },
        },
      },
    );
    assert.equal(response.status, 200);
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM inbox_threads").first()).n, 1);
  } finally {
    db.close();
  }
});

test("AI triage is grounded, encrypted and requires admin approval before use", async () => {
  const { db, env, password } = await fixture();
  try {
    env.AI = {
      run: async () => ({
        tool_calls: [
          {
            name: "classify_support_message",
            arguments: {
              classification: "faq",
              confidence: 0.97,
              language: "tr",
              sourceIds: ["account", "invented-source"],
              suggestedReply: "Kvieta hesabı açman gerekmez.",
              reason: "Hesap sorusu doğrudan SSS içinde açıklanıyor.",
            },
          },
        ],
      }),
    };
    const id = await receive(
      env,
      { name: "Tester", email: "visitor@example.com", subject: "Hesap gerekli mi?" },
      "help",
      "support@kvieta.app",
      { text: "Kvieta için hesap açmam gerekiyor mu?" },
    );
    const review = await classifySupport(env, {
      subject: "Hesap gerekli mi?",
      text: "Kvieta için hesap açmam gerekiyor mu?",
      mailbox: "support@kvieta.app",
    });
    assert.ok(review);
    assert.deepEqual(review.sourceIds, ["account"]);
    await saveAiReview(env, id!, review);
    const stored = await db.prepare("SELECT suggestion,reason FROM inbox_ai_reviews").first();
    assert.equal(stored.suggestion.includes("hesabı"), false);
    assert.equal(stored.reason.includes("SSS"), false);

    const logged = await adminResponse(req("/login", { password }), env);
    const cookie = logged.headers.get("set-cookie")!;
    const detail = await (
      await adminResponse(req("/threads/" + id, undefined, cookie), env)
    ).json();
    assert.equal(detail.ai.classification, "faq");
    assert.equal(detail.ai.suggestedReply, "Kvieta hesabı açman gerekmez.");
    assert.equal(detail.draft, "");

    const applied = await adminResponse(
      req("/threads/" + id + "/ai", { action: "apply" }, cookie),
      env,
    );
    assert.equal(applied.status, 200);
    const appliedDetail = await (
      await adminResponse(req("/threads/" + id, undefined, cookie), env)
    ).json();
    assert.match(appliedDetail.draft, /AI tarafından hazırlanmıştır/);
    assert.equal(appliedDetail.ai.state, "applied");

    await saveAiReview(env, id!, {
      classification: "spam",
      confidence: 0.99,
      language: "en",
      sourceIds: [],
      suggestedReply: "",
      reason: "Unrelated bulk advertising.",
    });
    assert.equal(
      (await db.prepare("SELECT status FROM inbox_threads WHERE id=?").bind(id).first()).status,
      "spam",
    );
    const inbox = await (await adminResponse(req("/threads", undefined, cookie), env)).json();
    assert.equal(inbox.threads.length, 0);
    const spam = await (
      await adminResponse(req("/threads?status=spam", undefined, cookie), env)
    ).json();
    assert.equal(spam.threads.length, 1);
  } finally {
    db.close();
  }
});

test("AI triage retrieves the notification guide and rejects an unrelated FAQ source", async () => {
  const { db, env } = await fixture();
  try {
    let prompt = "";
    env.AI = {
      run: async (_model, input) => {
        prompt = String(
          (input as { messages?: Array<{ content?: string }> }).messages?.at(-1)?.content ?? "",
        );
        return {
          tool_calls: [
            {
              name: "classify_support_message",
              arguments: {
                classification: "faq",
                confidence: 0.97,
                language: "tr",
                sourceIds: ["account"],
                suggestedReply: "Kvieta hesabı açman gerekmez.",
                reason: "Yanlış bir SSS eşleşmesi.",
              },
            },
          ],
        };
      },
    };
    const review = await classifySupport(env, {
      subject: "Bildirimler",
      text: "Odak oturumunda bildirimleri nasıl düzenleyebilirim?",
      mailbox: "support@kvieta.app",
    });
    assert.match(prompt, /\[usage:notifications\]/);
    assert.doesNotMatch(prompt, /\[account\]/);
    assert.equal(review?.classification, "needs_human");
    assert.equal(review?.suggestedReply, "");
    assert.deepEqual(review?.sourceIds, []);
  } finally {
    db.close();
  }
});

test("contact messages are AI-reviewed and obvious keyboard noise is moved to spam", async () => {
  const { db, env, password } = await fixture();
  try {
    const noise = await classifySupport(env, {
      subject: "Contact message",
      text: "sdfgsdgfdgfsfgd",
      mailbox: "contact@kvieta.app",
    });
    assert.equal(noise?.classification, "spam");
    assert.ok((noise?.confidence ?? 0) >= 0.98);
    let notifications = 0;
    const formResponse = await contactResponse(
      new Request("https://kvieta.app/api/contact", {
        method: "POST",
        headers: {
          origin: "https://kvieta.app",
          "content-type": "application/json",
          "cf-connecting-ip": "192.0.2.21",
        },
        body: JSON.stringify({
          name: "Noise",
          email: "noise@example.com",
          message: "sdfgsdgfdgfsfgd",
          topic: "contact",
        }),
      }),
      {
        ...env,
        SUPPORT_TO: "owner@example.com",
        SUPPORT_EMAIL_ACTIVE: "true",
        SUPPORT_RATE_LIMIT: { limit: async () => ({ success: true }) },
        SUPPORT_MAIL: {
          send: async () => {
            notifications++;
          },
        },
      },
    );
    assert.equal(formResponse.status, 200);
    assert.equal(notifications, 0);
    assert.equal(
      (await db.prepare("SELECT status FROM inbox_threads ORDER BY created_at DESC").first())
        .status,
      "spam",
    );
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM inbox_ai_reviews").first()).n, 1);
    const id = await receive(
      env,
      { name: "Noise", email: "noise@example.com", subject: "Contact message" },
      "contact",
      "contact@kvieta.app",
      { text: "sdfgsdgfdgfsfgd" },
    );
    await saveAiReview(env, id!, noise!);
    assert.equal(
      (await db.prepare("SELECT status FROM inbox_threads WHERE id=?").bind(id).first()).status,
      "spam",
    );

    let called = false;
    env.AI = {
      run: async () => {
        called = true;
        return {
          tool_calls: [
            {
              name: "classify_support_message",
              arguments: {
                classification: "contact",
                confidence: 0.96,
                language: "tr",
                sourceIds: [],
                suggestedReply: "",
                reason: "Meşru bir iş birliği mesajı.",
              },
            },
          ],
        };
      },
    };
    const contact = await classifySupport(env, {
      subject: "İş birliği",
      text: "Kvieta ile bir eğitim etkinliği için iş birliği yapmak istiyoruz.",
      mailbox: "contact@kvieta.app",
    });
    assert.equal(called, true);
    assert.equal(contact?.classification, "contact");

    const contactId = await receive(
      env,
      { name: "Partner", email: "partner@example.com", subject: "İş birliği" },
      "contact",
      "contact@kvieta.app",
      { text: "Kvieta ile bir eğitim etkinliği için iş birliği yapmak istiyoruz." },
    );
    const logged = await adminResponse(req("/login", { password }), env);
    const cookie = logged.headers.get("set-cookie")!;
    assert.equal(
      (await adminResponse(req("/threads/" + contactId + "/analyze", {}, cookie), env)).status,
      200,
    );
    const detail = await (
      await adminResponse(req("/threads/" + contactId, undefined, cookie), env)
    ).json();
    assert.equal(detail.ai.classification, "contact");
  } finally {
    db.close();
  }
});
