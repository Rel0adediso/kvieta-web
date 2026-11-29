import type { AdminEnv, ThreadRow, MessageRow, MessageBody } from "./types.ts";
import { json, login, session, readJson, cookie, local, privateHeaders } from "./auth.ts";
import { participant, messageBody, messageStatements, audit } from "./store.ts";
import { open, seal } from "./crypto.ts";
import { classifySupport, disclosure, readAiReview, saveAiReview } from "../ai-support.ts";
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const states = ["open", "replied", "resolved", "archived", "spam"];
export async function adminResponse(request: Request, env: AdminEnv): Promise<Response> {
  try {
    return await handle(request, env);
  } catch {
    return json(500, { error: "unavailable" });
  }
}
async function handle(request: Request, env: AdminEnv): Promise<Response> {
  const url = new URL(request.url),
    path = url.pathname.replace("/api/admin", "");
  if (url.protocol !== "https:" && !local(request, env))
    return json(403, { error: "https_required" });
  if (!["GET", "POST"].includes(request.method))
    return json(405, { error: "method" }, { Allow: "GET, POST" });
  if (
    request.method === "POST" &&
    (request.headers.get("origin") !== url.origin ||
      !request.headers.get("content-type")?.startsWith("application/json"))
  )
    return json(403, { error: "origin" });
  if (path === "/login" && request.method === "POST") return login(request, env);
  const auth = await session(request, env);
  if (!auth) return json(401, { error: "unauthorized" });
  const db = env.INBOX_DB!,
    secret = env.INBOX_ENCRYPTION_KEY!;
  if (path === "/session" && request.method === "GET")
    return json(200, {
      authenticated: true,
      expiresAt: auth.expiresAt,
      replyAvailable: !!env.RESEND_API_KEY && !local(request, env),
      aiAvailable: !!env.AI && !local(request, env),
      localPreview: local(request, env),
    });
  if (path === "/logout" && request.method === "POST") {
    await db.prepare("DELETE FROM admin_sessions WHERE token_hash=?").bind(auth.hash).run();
    return json(200, { ok: true }, { "Set-Cookie": cookie(request, env, "", 0) });
  }
  if (path === "/logout-all" && request.method === "POST") {
    await db.prepare("DELETE FROM admin_sessions").run();
    return json(200, { ok: true }, { "Set-Cookie": cookie(request, env, "", 0) });
  }
  if (path === "/threads" && request.method === "GET") {
    const status = url.searchParams.get("status") ?? "",
      mailbox = url.searchParams.get("mailbox") ?? "";
    const before = Number(url.searchParams.get("before") ?? Date.now() + 1),
      afterId = url.searchParams.get("afterId") ?? "";
    if (!Number.isSafeInteger(before) || before < 0) return json(400, { error: "invalid" });
    const conditions = ["(updated_at < ? OR (updated_at = ? AND id < ?))"];
    const bindings: unknown[] = [before, before, afterId];
    if (!status) conditions.push("status<>'spam'");
    else if (states.includes(status)) {
      conditions.push("status=?");
      bindings.push(status);
    } else if (status === "unread") conditions.push("unread=1");
    else if (status === "starred") conditions.push("starred=1");
    else if (status === "needs_human")
      conditions.push(
        "EXISTS (SELECT 1 FROM inbox_ai_reviews ai WHERE ai.thread_id=inbox_threads.id AND ai.classification='needs_human' AND ai.state='suggested')",
      );
    else if (status === "ai_suggested")
      conditions.push(
        "EXISTS (SELECT 1 FROM inbox_ai_reviews ai WHERE ai.thread_id=inbox_threads.id AND ai.classification IN ('faq','known_issue') AND ai.state='suggested')",
      );
    if (["support@kvieta.app", "contact@kvieta.app"].includes(mailbox)) {
      conditions.push("mailbox=?");
      bindings.push(mailbox);
    }
    const rows = await db
      .prepare(
        `SELECT * FROM inbox_threads WHERE ${conditions.join(" AND ")} ORDER BY updated_at DESC,id DESC LIMIT 41`,
      )
      .bind(...bindings)
      .all<ThreadRow>();
    const threads = await Promise.all(
      rows.results.slice(0, 40).map(async (row) => {
        const { participant: encrypted, ...safe } = row;
        const ai = await db
          .prepare("SELECT classification,confidence,state FROM inbox_ai_reviews WHERE thread_id=?")
          .bind(row.id)
          .first<{ classification: string; confidence: number; state: string }>();
        return { ...safe, ...(await participant(env, row)), ai };
      }),
    );
    const counts = await db
      .prepare(
        `SELECT COUNT(*) AS total,COALESCE(SUM(unread),0) AS unread,
          COALESCE(SUM(status='open'),0) AS open,COALESCE(SUM(status='resolved'),0) AS resolved,
          COALESCE(SUM(status='spam'),0) AS spam,
          (SELECT COUNT(*) FROM inbox_ai_reviews WHERE classification='needs_human' AND state='suggested') AS attention,
          (SELECT COUNT(*) FROM inbox_ai_reviews WHERE classification IN ('faq','known_issue') AND state='suggested') AS aiSuggested
         FROM inbox_threads`,
      )
      .first();
    const last = threads.at(-1);
    return json(200, {
      threads,
      counts,
      next: rows.results.length > 40 && last ? { before: last.updated_at, afterId: last.id } : null,
    });
  }
  const match =
    /^\/threads\/([a-f0-9-]+)(?:\/(draft|update|reply|ai|analyze|attachment)(?:\/([a-f0-9-]+)\/(\d+))?)?$/.exec(
      path,
    );
  if (!match || !uuid.test(match[1]!)) return json(404, { error: "not_found" });
  const id = match[1]!,
    action = match[2];
  const row = await db
    .prepare("SELECT * FROM inbox_threads WHERE id=?")
    .bind(id)
    .first<ThreadRow>();
  if (!row) return json(404, { error: "not_found" });
  if (!action && request.method === "GET") {
    const before = Number(url.searchParams.get("before") ?? Date.now() + 1);
    const beforeId = url.searchParams.get("beforeId") ?? "";
    if (!Number.isSafeInteger(before) || before < 0) return json(400, { error: "invalid" });
    const rows = await db
      .prepare(
        "SELECT * FROM inbox_messages WHERE thread_id=? AND (created_at<? OR (created_at=? AND id<?)) ORDER BY created_at DESC,id DESC LIMIT 51",
      )
      .bind(id, before, before, beforeId)
      .all<MessageRow>();
    const selectedRows = rows.results.slice(0, 50).reverse();
    const earliest = selectedRows[0];
    const older =
      rows.results.length > 50 && earliest
        ? { before: earliest.created_at, beforeId: earliest.id }
        : null;
    const messages = [];
    for (const m of selectedRows) {
      const body = await messageBody(env, m);
      messages.push({
        ...m,
        text: body.text,
        attachments: (body.attachments ?? []).map((a, i) => ({
          filename: a.filename,
          type: a.type,
          url: `/api/admin/threads/${id}/attachment/${m.id}/${i}`,
        })),
      });
    }
    const draft = await db
      .prepare("SELECT ciphertext FROM inbox_drafts WHERE thread_id=?")
      .bind(id)
      .first<{ ciphertext: string }>();
    const { participant: encrypted, ...safe } = row;
    return json(200, {
      thread: { ...safe, ...(await participant(env, row)) },
      messages,
      older,
      draft: draft ? await open<string>(draft.ciphertext, secret, "draft:" + id) : "",
      ai: await readAiReview(env, id),
    });
  }
  if (action === "attachment" && request.method === "GET") {
    const m = await db
      .prepare("SELECT * FROM inbox_messages WHERE id=? AND thread_id=?")
      .bind(match[3], id)
      .first<MessageRow>();
    if (!m) return json(404, { error: "not_found" });
    const a = (await messageBody(env, m)).attachments?.[Number(match[4])];
    if (!a || !["image/png", "image/jpeg", "image/webp"].includes(a.type))
      return json(404, { error: "not_found" });
    const response = json(200, {});
    return new Response(
      Uint8Array.from(atob(a.content), (c) => c.charCodeAt(0)),
      {
        headers: {
          ...privateHeaders,
          "Content-Type": a.type,
          "Content-Disposition": `attachment; filename="screenshot.${a.type === "image/png" ? "png" : a.type === "image/jpeg" ? "jpg" : "webp"}"`,
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      },
    );
  }
  if (request.method !== "POST") return json(405, { error: "method" });
  let data;
  try {
    data = await readJson(request);
  } catch {
    return json(400, { error: "invalid" });
  }
  if (action === "update") {
    const updates: string[] = [],
      values: unknown[] = [];
    if (typeof data["status"] === "string" && states.includes(data["status"])) {
      updates.push("status=?");
      values.push(data["status"]);
    }
    for (const key of ["unread", "starred"])
      if (typeof data[key] === "boolean") {
        updates.push(`${key}=?`);
        values.push(data[key] ? 1 : 0);
      }
    if (!updates.length) return json(400, { error: "invalid" });
    await db
      .prepare(`UPDATE inbox_threads SET ${updates.join(",")} WHERE id=?`)
      .bind(...values, id)
      .run();
    await audit(env, "thread_updated", id);
    return json(200, { ok: true });
  }
  if (action === "draft") {
    if (typeof data["text"] !== "string" || data["text"].length > 20000)
      return json(400, { error: "invalid" });
    await db
      .prepare(
        "INSERT INTO inbox_drafts (thread_id,ciphertext) VALUES (?,?) ON CONFLICT(thread_id) DO UPDATE SET ciphertext=excluded.ciphertext",
      )
      .bind(id, await seal(data["text"], secret, "draft:" + id))
      .run();
    return json(200, { ok: true });
  }
  if (action === "ai") {
    if (!["apply", "dismiss", "restore"].includes(String(data["action"])))
      return json(400, { error: "invalid" });
    const review = await readAiReview(env, id);
    if (!review) return json(404, { error: "not_found" });
    if (data["action"] === "apply") {
      if (!review.suggestedReply) return json(409, { error: "no_suggestion" });
      const text = `${review.suggestedReply}\n\n—\n${disclosure(review.language)}`;
      await db.batch([
        db
          .prepare(
            "INSERT INTO inbox_drafts (thread_id,ciphertext) VALUES (?,?) ON CONFLICT(thread_id) DO UPDATE SET ciphertext=excluded.ciphertext",
          )
          .bind(id, await seal(text, secret, "draft:" + id)),
        db
          .prepare("UPDATE inbox_ai_reviews SET state='applied',updated_at=? WHERE thread_id=?")
          .bind(Date.now(), id),
      ]);
      await audit(env, "ai_draft_applied", id);
      return json(200, { ok: true, text });
    }
    const state = data["action"] === "dismiss" ? "dismissed" : "suggested";
    await db
      .prepare("UPDATE inbox_ai_reviews SET state=?,updated_at=? WHERE thread_id=?")
      .bind(state, Date.now(), id)
      .run();
    await audit(env, `ai_${state}`, id);
    return json(200, { ok: true });
  }
  if (action === "analyze") {
    if (!env.AI || local(request, env)) return json(503, { error: "ai_not_configured" });
    if (!["support@kvieta.app", "contact@kvieta.app"].includes(row.mailbox.toLowerCase()))
      return json(400, { error: "invalid" });
    const latest = await db
      .prepare(
        "SELECT * FROM inbox_messages WHERE thread_id=? AND direction='inbound' ORDER BY created_at DESC,id DESC LIMIT 1",
      )
      .bind(id)
      .first<MessageRow>();
    if (!latest) return json(404, { error: "not_found" });
    const body = await messageBody(env, latest);
    const person = await participant(env, row);
    const review = await classifySupport(env, {
      subject: person.subject,
      text: body.text,
      mailbox: row.mailbox,
    });
    if (!review) return json(502, { error: "ai_failed" });
    await saveAiReview(env, id, review);
    await audit(env, "ai_reviewed", id);
    return json(200, { ok: true });
  }
  if (action === "reply") {
    if (!env.RESEND_API_KEY || local(request, env))
      return json(503, { error: "reply_not_configured" });
    if (
      typeof data["text"] !== "string" ||
      data["text"].trim().length < 1 ||
      data["text"].length > 20000 ||
      typeof data["requestId"] !== "string" ||
      !uuid.test(data["requestId"])
    )
      return json(400, { error: "invalid" });
    const replyId = data["requestId"];
    let msg = await db
      .prepare("SELECT * FROM inbox_messages WHERE id=?")
      .bind(replyId)
      .first<MessageRow>();
    let body: MessageBody = { text: data["text"].trim() };
    if (msg) {
      if (msg.thread_id !== id || msg.direction !== "outbound")
        return json(409, { error: "invalid_retry" });
      if (msg.state === "sent") return json(200, { ok: true });
      if (msg.created_at < Date.now() - 23 * 3600000) return json(409, { error: "check_delivery" });
      body = await messageBody(env, msg);
      if (body.text !== data["text"].trim()) return json(409, { error: "invalid_retry" });
    } else {
      await db.batch(await messageStatements(env, id, replyId, "outbound", "pending", body));
      msg = {
        id: replyId,
        thread_id: id,
        direction: "outbound",
        state: "pending",
        created_at: Date.now(),
      };
    }
    const person = await participant(env, row);
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `kvieta-${replyId}`,
        },
        body: JSON.stringify({
          from: `Kvieta <${row.mailbox}>`,
          to: [person.email],
          reply_to: row.mailbox,
          subject: `Re: ${person.subject.slice(0, 160)} [Kvieta #${id}]`,
          text: body.text,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        await db.prepare("UPDATE inbox_messages SET state='failed' WHERE id=?").bind(replyId).run();
        return json(502, { error: "send_failed" });
      }
      await db.batch([
        db.prepare("UPDATE inbox_messages SET state='sent' WHERE id=?").bind(replyId),
        db
          .prepare("UPDATE inbox_threads SET status='replied',unread=0,updated_at=? WHERE id=?")
          .bind(Date.now(), id),
        db.prepare("DELETE FROM inbox_drafts WHERE thread_id=?").bind(id),
      ]);
      await audit(env, "reply_sent", id);
      return json(200, { ok: true });
    } catch {
      await db.prepare("UPDATE inbox_messages SET state='unknown' WHERE id=?").bind(replyId).run();
      return json(502, { error: "delivery_unknown" });
    }
  }
  return json(404, { error: "not_found" });
}
