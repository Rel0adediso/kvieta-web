CREATE TABLE IF NOT EXISTS inbox_threads (
 id TEXT PRIMARY KEY, participant TEXT NOT NULL, topic TEXT NOT NULL, mailbox TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open', unread INTEGER NOT NULL DEFAULT 1, starred INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS inbox_threads_updated ON inbox_threads(updated_at DESC, id DESC);
CREATE TABLE IF NOT EXISTS inbox_messages (
 id TEXT PRIMARY KEY, thread_id TEXT NOT NULL REFERENCES inbox_threads(id) ON DELETE CASCADE,
 direction TEXT NOT NULL, state TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS inbox_messages_thread ON inbox_messages(thread_id, created_at);
CREATE TABLE IF NOT EXISTS inbox_parts (
 message_id TEXT NOT NULL REFERENCES inbox_messages(id) ON DELETE CASCADE, part INTEGER NOT NULL,
 ciphertext TEXT NOT NULL, PRIMARY KEY(message_id,part)
);
CREATE TABLE IF NOT EXISTS admin_sessions (
 token_hash TEXT PRIMARY KEY, password_version TEXT NOT NULL, expires_at INTEGER NOT NULL, last_seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_login_attempts (bucket INTEGER PRIMARY KEY, attempts INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS inbox_ingested (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS inbox_audit (id TEXT PRIMARY KEY, action TEXT NOT NULL, thread_id TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS inbox_drafts (thread_id TEXT PRIMARY KEY REFERENCES inbox_threads(id) ON DELETE CASCADE, ciphertext TEXT NOT NULL);
