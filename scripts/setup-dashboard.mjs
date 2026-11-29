import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { passwordHash, verifyPassword, randomToken } from "../src/lib/admin/crypto.ts";
const origin = "http://127.0.0.1:4190",
  file = new URL("../.dashboard-secrets.local", import.meta.url);
async function secrets() {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return {};
  }
}
const page = `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kvieta — Özel kurulum</title><style>body{background:#eae7dc;color:#25281d;font:16px/1.6 system-ui;margin:0;padding:40px 20px}main{max-width:500px;margin:auto;background:#f5f2e8;padding:32px;border-radius:20px}input,button{box-sizing:border-box;width:100%;font:inherit;padding:12px;border-radius:9px;border:1px solid #c4c5b6}label{display:block;margin:20px 0}button{background:#4e5a35;color:white;cursor:pointer}small{color:#606552}#status{white-space:pre-wrap}</style><main><small>KVIETA · YEREL KURULUM</small><h1>Şifreni sen belirle.</h1><p>Bu ekran yalnızca kendi bilgisayarında çalışır. Şifren saklanmaz; doğrulama özeti oluşturulur. Kurulum bilgileri site dosyalarına ve GitHub’a eklenmez.</p><form id="form"><label>Mevcut şifre <small>(ilk kurulumda boş bırak)</small><input name="current" type="password" autocomplete="current-password"></label><label>Yeni şifre <small>(en az 12 karakter; değiştirmeyeceksen boş bırak)</small><input name="password" type="password" minlength="12" maxlength="256" autocomplete="new-password"></label><label>Yeni şifreyi tekrar yaz<input name="confirm" type="password" autocomplete="new-password"></label><label>Resend API anahtarı <small>(isteğe bağlı; sonradan eklenebilir)</small><input name="key" type="password" autocomplete="off" placeholder="re_…"></label><button>Güvenli şekilde kaydet</button></form><p id="status" role="status"></p><a href="http://127.0.0.1:4191/dashboard">Dashboard’a geç →</a><script>document.getElementById('form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));const s=document.getElementById('status');try{const r=await fetch('/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});const result=await r.json();s.textContent=result.message;if(r.ok)f.reset();}catch{s.textContent='Kaydedilemedi. Tekrar dene.'}}</script></main></html>`;
createServer(async (req, res) => {
  const reply = (status, data) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
    });
    res.end(JSON.stringify(data));
  };
  try {
    if (req.headers.host !== "127.0.0.1:4190") return reply(403, { message: "Geçersiz adres." });
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Frame-Options": "DENY",
        "Content-Security-Policy":
          "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'",
      });
      res.end(page);
      return;
    }
    if (
      req.method !== "POST" ||
      req.url !== "/setup" ||
      req.headers.origin !== origin ||
      req.headers["content-type"] !== "application/json"
    )
      return reply(403, { message: "İstek kabul edilmedi." });
    let text = "";
    for await (const chunk of req) {
      text += chunk;
      if (text.length > 4096) return reply(413, { message: "İstek çok büyük." });
    }
    const data = JSON.parse(text),
      old = await secrets();
    if (
      old.ADMIN_PASSWORD_HASH &&
      !(
        typeof data.current === "string" &&
        (await verifyPassword(data.current, old.ADMIN_PASSWORD_HASH))
      )
    )
      return reply(401, { message: "Mevcut şifre doğru değil." });
    if (!old.ADMIN_PASSWORD_HASH || data.password) {
      if (
        typeof data.password !== "string" ||
        data.password.length < 12 ||
        data.password.length > 256 ||
        data.password !== data.confirm
      )
        return reply(400, { message: "En az 12 karakterlik aynı şifreyi iki kez gir." });
      old.ADMIN_PASSWORD_HASH = await passwordHash(data.password);
    }
    if (data.key) {
      if (typeof data.key !== "string" || !/^re_[A-Za-z0-9_-]{10,200}$/.test(data.key))
        return reply(400, { message: "Resend anahtarının biçimini kontrol et." });
      old.RESEND_API_KEY = data.key;
    }
    old.INBOX_ENCRYPTION_KEY ??= randomToken();
    await writeFile(file, JSON.stringify(old), "utf8");
    reply(200, {
      message: "Kaydedildi. Dashboard’a giriş yapabilirsin. Canlıya aktarma ayrı yapılır.",
    });
  } catch {
    reply(500, { message: "Kurulum tamamlanamadı." });
  }
}).listen(4190, "127.0.0.1", () => console.log("Private setup: " + origin));
