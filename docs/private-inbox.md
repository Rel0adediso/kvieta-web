# Private inbox operations

The `/dashboard` shell is public; all message, draft, attachment and reply endpoints require a server-validated owner session. No owner password, hash, encryption key, recipient data or Resend key is embedded in browser assets. Data visible to an authenticated owner can naturally also be inspected by that owner in their browser.

## Secrets and access

Run `node scripts/setup-dashboard.mjs` on the owner's computer and open `http://127.0.0.1:4190/`. Choose a password of at least 12 characters. The setup stores a salted PBKDF2-SHA256 verifier (100,000 iterations), a random AES-256-GCM key and the optional send-only Resend API key in the git-ignored `.dashboard-secrets.local` file. It never saves the clear password. Later changes require the current password. Close the setup process when finished.

The encrypted inbox requires the same `INBOX_ENCRYPTION_KEY` in both Workers. **Preserve a private backup of this key.** Do not generate a replacement for an existing inbox: existing messages would become unreadable. Changing the password verifier revokes all old sessions without changing the data key. Password reset is performed by replacing the Worker secret from the owner's authenticated Cloudflare account.

Production secrets: `ADMIN_PASSWORD_HASH`, `INBOX_ENCRYPTION_KEY`, `RESEND_API_KEY` on `kvieta-site`; only `INBOX_ENCRYPTION_KEY` on `kvieta-inbox-receiver`. Do not use `VITE_` variables for any of these. Upload secrets with Wrangler, never add them to JSONC configuration or commit them.

Owner sessions use random 256-bit tokens, stored as hashes in D1; cookies are Secure, HttpOnly, SameSite=Strict. Absolute lifetime is 8 hours, server idle expiry is 30 minutes. Login attempts are limited by Cloudflare per IP and a database-backed global minute limit. Mutations require exact same-origin JSON requests. The dashboard and its API use no-store/noindex and cannot be framed. The localhost preview permits an HTTP-only development cookie only on loopback with `LOCAL_PREVIEW=true`; never configure that variable in production.

## Storage and mail

D1 `kvieta-inbox` uses the numbered SQL files in `migrations/`. Participants, message bodies, image payloads, drafts, AI suggestions and AI explanations are encrypted with per-record AES-GCM context binding. Message ciphertext is split into bounded rows to respect D1 row limits. Topic, mailbox, timestamps, AI classification labels and workflow flags are not encrypted, but are accessible only through authenticated endpoints or the Cloudflare owner account.

Website forms store to D1 before sending the existing Gmail notification. If Gmail notification fails after storage, the form still succeeds because the inbox has the message. Incoming direct email routes for **only** `support@kvieta.app` and `contact@kvieta.app` must invoke `kvieta-inbox-receiver`; this Worker stores a copy and forwards the original to the existing verified Gmail destination. Do not enable Resend receiving or replace the root MX records. Existing Gmail history is not imported automatically.

Resend must verify `kvieta.app` for outbound mail. Its send-only key is sufficient. The server chooses the recipient from the stored conversation and uses that conversation's contact/support mailbox as From and Reply-To. Replies include a random conversation reference in the subject; an incoming reply rejoins a thread only when mailbox and participant match. Emails are rendered as text; external images, email HTML, and scripts are never executed. Outbound provider acceptance is marked sent; it is not a guarantee of inbox delivery.

Failed/uncertain outbound requests retain an encrypted record and reuse a stable provider idempotency key on retries. After 23 hours, uncertain automatic retries stop; inspect the provider before sending a new message. Incoming email attachments are limited to 2 MB of PNG/JPEG/WebP; unsupported attachments and originals above 5 MB remain in the forwarded Gmail copy, with a note in the dashboard. No bulk sends or arbitrary recipients are supported.

Support message subjects and text may be sent to the bound Cloudflare Workers AI model for triage. Names, sender addresses and attachments are not included in the AI request. The support knowledge index is generated from the site's FAQ, guide, features, modes, roadmap and changelog, plus curated operational and security facts from the application documentation. Every request includes the stable project brief and retrieves only the most relevant knowledge entries, reducing cost and preventing unrelated FAQ answers. The model must return one of the fixed classifications and can cite only sources retrieved for that exact message; a FAQ or known-issue answer with no valid retrieved source is downgraded to human review and its suggestion is discarded. Invalid output fails closed and leaves the message for the owner. High-confidence spam is moved to the recoverable Spam view and never deleted. AI reply suggestions are never sent automatically: the owner must copy a suggestion into the encrypted draft, review it and confirm the existing reply flow. The disclosure footer is appended server-side. Contact-mailbox messages skip AI triage.

## Preview and verification

`npm run build` then `node scripts/preview.mjs --port 4191 --dashboard` opens an isolated local SQLite inbox under git-ignored `.local-dashboard/`. It loads local secrets per request but never sends real mail. DEMO records, if present, are local only. `npm test` exercises encryption, access control, session revocation, CSRF rejection, login limiting, attachments and idempotent sending with a mocked provider. `npm run check:site -- <origin>` checks public routes.

Deployment sequence: apply the D1 migration; provision both Workers' secrets; deploy the built site and receiver; then change the two existing Cloudflare mail routing rules from forwarding to the receiver Worker. Verify authenticated and unauthenticated API behavior and request the owner's real inbox confirmation. Keep the previous forwarding destination available for rollback.
