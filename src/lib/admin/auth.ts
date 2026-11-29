import { digest, randomToken, verifyPassword } from "./crypto.ts";
import type { AdminEnv } from "./types.ts";
import { storeReady } from "./store.ts";
export const privateHeaders = {
  "Cache-Control": "no-store, private",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
};
export const json = (status: number, data: unknown, extra: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { ...privateHeaders, ...extra } });
export function local(request: Request, env: AdminEnv) {
  return (
    env.LOCAL_PREVIEW === "true" &&
    ["127.0.0.1", "localhost"].includes(new URL(request.url).hostname)
  );
}
const cookieName = (request: Request, env: AdminEnv) =>
  local(request, env) ? "kvieta_local_session" : "__Host-kvieta_session";
export function token(request: Request, env: AdminEnv) {
  return (
    request.headers
      .get("cookie")
      ?.split(";")
      .map((x) => x.trim())
      .find((x) => x.startsWith(cookieName(request, env) + "="))
      ?.split("=")[1] ?? ""
  );
}
export function cookie(request: Request, env: AdminEnv, value: string, age = 28800) {
  return `${cookieName(request, env)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${local(request, env) ? "" : "; Secure"}`;
}
export async function session(request: Request, env: AdminEnv) {
  if (!storeReady(env) || !env.ADMIN_PASSWORD_HASH) return null;
  const raw = token(request, env);
  if (!/^[a-f0-9]{64}$/.test(raw)) return null;
  const hash = await digest(raw),
    row = await env.INBOX_DB.prepare("SELECT * FROM admin_sessions WHERE token_hash=?")
      .bind(hash)
      .first<{ expires_at: number; last_seen: number; password_version: string }>();
  if (
    !row ||
    row.expires_at < Date.now() ||
    row.last_seen < Date.now() - 1800000 ||
    row.password_version !== (await digest(env.ADMIN_PASSWORD_HASH))
  )
    return null;
  await env.INBOX_DB.prepare("UPDATE admin_sessions SET last_seen=? WHERE token_hash=?")
    .bind(Date.now(), hash)
    .run();
  return { hash, expiresAt: row.expires_at };
}
export async function readJson(request: Request, limit = 100000): Promise<Record<string, unknown>> {
  const reader = request.body?.getReader();
  if (!reader) throw Error("body");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw Error("body");
    }
    chunks.push(value);
  }
  const data = JSON.parse(
    new TextDecoder().decode(Uint8Array.from(chunks.flatMap((c) => Array.from(c)))),
  );
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error("body");
  return data;
}
export async function login(request: Request, env: AdminEnv) {
  if (
    !storeReady(env) ||
    !env.ADMIN_PASSWORD_HASH ||
    (!env.ADMIN_RATE_LIMIT && !local(request, env))
  )
    return json(503, { error: "not_configured" });
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip && !local(request, env)) return json(503, { error: "unavailable" });
  if (env.ADMIN_RATE_LIMIT && !(await env.ADMIN_RATE_LIMIT.limit({ key: ip ?? "local" })).success)
    return json(429, { error: "rate_limit" });
  const bucket = Math.floor(Date.now() / 60000);
  await env.INBOX_DB.prepare(
    "INSERT INTO admin_login_attempts (bucket,attempts) VALUES (?,1) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1",
  )
    .bind(bucket)
    .run();
  const attempts = await env.INBOX_DB.prepare(
    "SELECT attempts FROM admin_login_attempts WHERE bucket=?",
  )
    .bind(bucket)
    .first<{ attempts: number }>();
  if ((attempts?.attempts ?? 100) > 20) return json(429, { error: "rate_limit" });
  let data;
  try {
    data = await readJson(request, 4096);
  } catch {
    return json(400, { error: "invalid" });
  }
  if (
    typeof data["password"] !== "string" ||
    data["password"].length > 256 ||
    !(await verifyPassword(data["password"], env.ADMIN_PASSWORD_HASH))
  )
    return json(401, { error: "credentials" });
  const raw = randomToken(),
    now = Date.now();
  await env.INBOX_DB.batch([
    env.INBOX_DB.prepare("DELETE FROM admin_sessions WHERE expires_at<? OR last_seen<?").bind(
      now,
      now - 1800000,
    ),
    env.INBOX_DB.prepare("DELETE FROM admin_login_attempts WHERE bucket<?").bind(bucket - 10),
    env.INBOX_DB.prepare(
      "INSERT INTO admin_sessions (token_hash,password_version,expires_at,last_seen) VALUES (?,?,?,?)",
    ).bind(await digest(raw), await digest(env.ADMIN_PASSWORD_HASH), now + 28800000, now),
  ]);
  return json(200, { ok: true }, { "Set-Cookie": cookie(request, env, raw) });
}
