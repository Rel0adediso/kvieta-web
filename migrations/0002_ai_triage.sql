CREATE TABLE IF NOT EXISTS inbox_ai_reviews (
 thread_id TEXT PRIMARY KEY REFERENCES inbox_threads(id) ON DELETE CASCADE,
 classification TEXT NOT NULL,
 confidence REAL NOT NULL,
 language TEXT NOT NULL,
 source_ids TEXT NOT NULL DEFAULT '[]',
 state TEXT NOT NULL DEFAULT 'suggested',
 suggestion TEXT,
 reason TEXT,
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS inbox_ai_reviews_classification
 ON inbox_ai_reviews(classification, confidence DESC, updated_at DESC);
