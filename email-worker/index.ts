import PostalMime from "postal-mime";
import { hex } from "../src/lib/admin/crypto";
import { receive, participant } from "../src/lib/admin/store";
import type { AdminEnv, ThreadRow, Attachment } from "../src/lib/admin/types";
import { classifySupport, saveAiReview } from "../src/lib/ai-support";
type Incoming = {
  from: string;
  to: string;
  raw: ReadableStream<Uint8Array>;
  rawSize: number;
  forward(address: string): Promise<void>;
  setReject(reason: string): void;
};
type Env = AdminEnv & { SUPPORT_TO: string };
export default {
  async email(message: Incoming, env: Env) {
    if (!["contact@kvieta.app", "support@kvieta.app"].includes(message.to.toLowerCase())) {
      message.setReject("Unknown mailbox");
      return;
    }
    // Oversized mail still reaches the existing private Gmail destination.
    if (message.rawSize > 5 * 1024 * 1024) {
      try {
        await receive(
          env,
          {
            name: message.from.slice(0, 120),
            email: message.from,
            subject: "Large email — original in Gmail",
          },
          message.to.startsWith("support") ? "help" : "contact",
          message.to.toLowerCase(),
          {
            text: "This email exceeds the dashboard size limit. The original message and attachments were forwarded to the owner’s Gmail inbox.",
          },
        );
      } catch {
        console.error("Inbox metadata storage failed.");
      }
      await message.forward(env.SUPPORT_TO);
      return;
    }
    let suppressForward = false;
    try {
      const raw = await new Response(message.raw).arrayBuffer();
      const parsed = await PostalMime.parse(raw, { attachmentEncoding: "base64" });
      const email = (parsed.from?.address ?? message.from).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw Error("sender");
      const subject = (parsed.subject ?? "Email").replace(/[\r\n]/g, " ").slice(0, 240);
      let text = (
        parsed.text ??
        (parsed.html ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ") ??
        ""
      ).slice(0, 20000);
      const attachments: Attachment[] = [];
      let size = 0;
      for (const a of parsed.attachments ?? []) {
        const content = typeof a.content === "string" ? a.content : "";
        const bytes = Math.ceil((content.length * 3) / 4);
        if (
          ["image/png", "image/jpeg", "image/webp"].includes(a.mimeType) &&
          size + bytes <= 2 * 1024 * 1024
        ) {
          attachments.push({ content, type: a.mimeType, filename: "screenshot" });
          size += bytes;
        }
      }
      if ((parsed.attachments?.length ?? 0) > attachments.length)
        text += "\n\n[Some attachments are available only in the original forwarded email.]";
      let existingId: string | undefined;
      const id = /\[Kvieta #([a-f0-9-]{36})\]/i.exec(subject)?.[1];
      if (id) {
        const row = await env
          .INBOX_DB!.prepare("SELECT * FROM inbox_threads WHERE id=?")
          .bind(id)
          .first<ThreadRow>();
        if (
          row &&
          row.mailbox.toLowerCase() === message.to.toLowerCase() &&
          (await participant(env, row)).email.toLowerCase() === email
        )
          existingId = id;
      }
      const threadId = await receive(
        env,
        { name: (parsed.from?.name ?? email).slice(0, 120), email, subject },
        message.to.startsWith("support") ? "help" : "contact",
        message.to.toLowerCase(),
        { text, attachments },
        existingId,
        hex(await crypto.subtle.digest("SHA-256", raw)),
      );
      if (threadId) {
        const review = await classifySupport(env, {
          subject,
          text,
          mailbox: message.to.toLowerCase(),
        });
        if (review) {
          await saveAiReview(env, threadId, review);
          suppressForward = review.classification === "spam" && review.confidence >= 0.98;
        }
      }
    } catch {
      console.error("Inbox storage failed; original email is forwarded.");
    }
    if (!suppressForward) await message.forward(env.SUPPORT_TO);
  },
};
