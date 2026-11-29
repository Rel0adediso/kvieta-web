import { receive, storeReady } from "./admin/store.ts";
import type { AdminEnv } from "./admin/types.ts";
import { classifySupport, saveAiReview } from "./ai-support.ts";
export type ContactEnv = AdminEnv & {
  SUPPORT_TO?: string;
  SUPPORT_EMAIL_ACTIVE?: string;
  SUPPORT_MAIL?: {
    send(message: {
      from: string;
      to: string;
      replyTo: string;
      subject: string;
      text: string;
      attachments?: {
        content: string;
        filename: string;
        type: string;
        disposition: "attachment";
      }[];
    }): Promise<unknown>;
  };
  SUPPORT_RATE_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const result = (status: number, data: Record<string, unknown>) =>
  Response.json(data, { status, headers });

export async function contactResponse(request: Request, env: ContactEnv): Promise<Response> {
  const available = Boolean(
    env.SUPPORT_TO &&
    env.SUPPORT_MAIL &&
    env.SUPPORT_RATE_LIMIT &&
    env.SUPPORT_EMAIL_ACTIVE === "true",
  );
  if (request.method === "GET")
    return result(200, { available, emailAvailable: env.SUPPORT_EMAIL_ACTIVE === "true" });
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, POST" } });
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return result(403, { error: "origin" });
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return result(415, { error: "content_type" });
  if (!available) return result(503, { error: "unavailable" });
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return result(503, { error: "unavailable" });
  try {
    const allowed = await env.SUPPORT_RATE_LIMIT!.limit({ key: ip });
    if (!allowed.success) return result(429, { error: "rate_limit" });
  } catch {
    return result(503, { error: "unavailable" });
  }

  // Limit the actual stream, not only the caller-provided Content-Length.
  const reader = request.body?.getReader();
  if (!reader) return result(400, { error: "body" });
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2850000) {
      await reader.cancel();
      return result(413, { error: "too_large" });
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return result(400, { error: "body" });
    data = parsed as Record<string, unknown>;
  } catch {
    return result(400, { error: "body" });
  }
  const field = (key: string) => (typeof data[key] === "string" ? data[key].trim() : "");
  if (field("website")) return result(400, { error: "invalid" });
  const name = field("name"),
    email = field("email"),
    message = field("message"),
    topic = field("topic");
  if (
    !name ||
    name.length > 80 ||
    /[\r\n]/.test(name) ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    message.length < 10 ||
    message.length > 5000 ||
    !["bug", "idea", "help", "contact"].includes(topic)
  )
    return result(400, { error: "invalid" });
  const attachments: {
    content: string;
    filename: string;
    type: string;
    disposition: "attachment";
  }[] = [];
  if (data["screenshot"] !== undefined) {
    const image = data["screenshot"] as { content?: unknown; type?: unknown } | null;
    if (
      !image ||
      typeof image.content !== "string" ||
      typeof image.type !== "string" ||
      !/^(image\/png|image\/jpeg|image\/webp)$/.test(image.type) ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(image.content)
    )
      return result(400, { error: "attachment" });
    let binary: string;
    try {
      binary = atob(image.content);
    } catch {
      return result(400, { error: "attachment" });
    }
    if (binary.length > 2 * 1024 * 1024) return result(413, { error: "attachment" });
    const valid =
      image.type === "image/png"
        ? binary.startsWith("\x89PNG\r\n\x1a\n")
        : image.type === "image/jpeg"
          ? binary.startsWith("\xff\xd8\xff")
          : binary.startsWith("RIFF") && binary.slice(8, 12) === "WEBP";
    if (!valid) return result(400, { error: "attachment" });
    attachments.push({
      content: image.content,
      type: image.type,
      filename: `screenshot.${image.type === "image/png" ? "png" : image.type === "image/jpeg" ? "jpg" : "webp"}`,
      disposition: "attachment",
    });
  }
  try {
    let stored = false;
    let suppressNotification = false;
    if (env.INBOX_DB) {
      if (!storeReady(env)) return result(503, { error: "unavailable" });
      const threadId = await receive(
        env,
        { name, email, subject: topic === "contact" ? "Contact message" : "Support: " + topic },
        topic,
        topic === "contact" ? "contact@kvieta.app" : "support@kvieta.app",
        { text: message, attachments },
      );
      if (threadId) {
        const review = await classifySupport(env, {
          subject: topic === "contact" ? "Contact message" : "Support: " + topic,
          text: message,
          mailbox: topic === "contact" ? "contact@kvieta.app" : "support@kvieta.app",
        });
        if (review) {
          await saveAiReview(env, threadId, review);
          suppressNotification = review.classification === "spam" && review.confidence >= 0.98;
        }
      }
      stored = true;
    }
    if (!suppressNotification) {
      try {
        await env.SUPPORT_MAIL!.send({
          from: "contact@kvieta.app",
          to: env.SUPPORT_TO!,
          replyTo: email,
          subject: "[Kvieta] " + topic,
          text: "Name: " + name + "\nEmail: " + email + "\nTopic: " + topic + "\n\n" + message,
          ...(attachments.length ? { attachments } : {}),
        });
      } catch {
        if (!stored) return result(502, { error: "delivery" });
      }
    }
    return result(200, { sent: true });
  } catch {
    // Do not include message contents or provider details in logs or responses.
    return result(502, { error: "delivery" });
  }
}
