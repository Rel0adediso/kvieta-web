const encoder = new TextEncoder();
export function hex(bytes: ArrayBuffer | Uint8Array) {
  return Array.from(new Uint8Array(bytes instanceof Uint8Array ? bytes : bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
export function unhex(value: string) {
  if (!/^(?:[a-f0-9]{2})+$/i.test(value)) throw Error("invalid encoding");
  return Uint8Array.from(value.match(/../g)!, (v) => parseInt(v, 16));
}
export const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export async function digest(value: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}
export async function passwordHash(password: string, salt = randomToken()) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: unhex(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return `pbkdf2$100000$${salt}$${hex(hash)}`;
}
export async function verifyPassword(password: string, stored: string) {
  if (!/^pbkdf2\$100000\$[a-f0-9]{64}\$[a-f0-9]{64}$/.test(stored)) return false;
  const actual = await passwordHash(password, stored.split("$")[2]);
  let different = actual.length ^ stored.length;
  for (let i = 0; i < actual.length; i++) different |= actual.charCodeAt(i) ^ stored.charCodeAt(i);
  return different === 0;
}
async function aes(secret: string) {
  if (!/^[a-f0-9]{64}$/.test(secret)) throw Error("invalid encryption key");
  return crypto.subtle.importKey("raw", unhex(secret), "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function seal(data: unknown, secret: string, context: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(context) },
    await aes(secret),
    encoder.encode(JSON.stringify(data)),
  );
  const bytes = new Uint8Array(encrypted);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return hex(iv) + "." + btoa(binary);
}
export async function open<T>(value: string, secret: string, context: string): Promise<T> {
  const [iv, body] = value.split(".");
  if (!iv || !body) throw Error("invalid encrypted record");
  return JSON.parse(
    new TextDecoder().decode(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: unhex(iv), additionalData: encoder.encode(context) },
        await aes(secret),
        Uint8Array.from(atob(body), (c) => c.charCodeAt(0)),
      ),
    ),
  ) as T;
}
