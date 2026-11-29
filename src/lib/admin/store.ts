import { open, seal } from "./crypto.ts";
import type {
  AdminEnv,
  Participant,
  MessageBody,
  ThreadRow,
  MessageRow,
  Statement,
} from "./types.ts";
export function storeReady(
  env: AdminEnv,
): env is AdminEnv & { INBOX_DB: NonNullable<AdminEnv["INBOX_DB"]>; INBOX_ENCRYPTION_KEY: string } {
  return !!env.INBOX_DB && /^[a-f0-9]{64}$/.test(env.INBOX_ENCRYPTION_KEY ?? "");
}
export async function messageStatements(
  env: AdminEnv,
  threadId: string,
  id: string,
  direction: string,
  state: string,
  body: MessageBody,
  now = Date.now(),
): Promise<Statement[]> {
  if (!storeReady(env)) throw Error("store unavailable");
  const encrypted = await seal(body, env.INBOX_ENCRYPTION_KEY, "message:" + id);
  const statements = [
    env.INBOX_DB.prepare(
      "INSERT INTO inbox_messages (id,thread_id,direction,state,created_at) VALUES (?,?,?,?,?)",
    ).bind(id, threadId, direction, state, now),
  ];
  for (let part = 0; part * 400000 < encrypted.length; part++)
    statements.push(
      env.INBOX_DB.prepare(
        "INSERT INTO inbox_parts (message_id,part,ciphertext) VALUES (?,?,?)",
      ).bind(id, part, encrypted.slice(part * 400000, (part + 1) * 400000)),
    );
  return statements;
}
export async function receive(
  env: AdminEnv,
  participant: Participant,
  topic: string,
  mailbox: string,
  body: MessageBody,
  existingId?: string,
  ingestId?: string,
) {
  if (!storeReady(env)) throw Error("store unavailable");
  const now = Date.now(),
    id = existingId ?? crypto.randomUUID(),
    messageId = crypto.randomUUID();
  const statements: Statement[] = [];
  if (ingestId) {
    if (
      await env.INBOX_DB.prepare("SELECT id FROM inbox_ingested WHERE id=?").bind(ingestId).first()
    )
      return;
    statements.push(
      env.INBOX_DB.prepare("INSERT INTO inbox_ingested (id,created_at) VALUES (?,?)").bind(
        ingestId,
        now,
      ),
    );
  }
  if (!existingId)
    statements.push(
      env.INBOX_DB.prepare(
        "INSERT INTO inbox_threads (id,participant,topic,mailbox,created_at,updated_at) VALUES (?,?,?,?,?,?)",
      ).bind(
        id,
        await seal(participant, env.INBOX_ENCRYPTION_KEY, "thread:" + id),
        topic,
        mailbox,
        now,
        now,
      ),
    );
  else
    statements.push(
      env.INBOX_DB.prepare(
        "UPDATE inbox_threads SET unread=1,status='open',updated_at=? WHERE id=?",
      ).bind(now, id),
    );
  statements.push(
    ...(await messageStatements(env, id, messageId, "inbound", "received", body, now)),
  );
  await env.INBOX_DB.batch(statements);
  return id;
}
export async function participant(env: AdminEnv, row: ThreadRow) {
  return open<Participant>(row.participant, env.INBOX_ENCRYPTION_KEY!, "thread:" + row.id);
}
export async function messageBody(env: AdminEnv, row: MessageRow) {
  const parts = await env
    .INBOX_DB!.prepare("SELECT ciphertext FROM inbox_parts WHERE message_id=? ORDER BY part")
    .bind(row.id)
    .all<{ ciphertext: string }>();
  return open<MessageBody>(
    parts.results.map((p) => p.ciphertext).join(""),
    env.INBOX_ENCRYPTION_KEY!,
    "message:" + row.id,
  );
}
export function audit(env: AdminEnv, action: string, id: string | null = null) {
  return env
    .INBOX_DB!.prepare("INSERT INTO inbox_audit (id,action,thread_id,created_at) VALUES (?,?,?,?)")
    .bind(crypto.randomUUID(), action, id, Date.now())
    .run();
}
