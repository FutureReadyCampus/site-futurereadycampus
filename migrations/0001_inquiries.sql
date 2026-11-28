PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS inquiries (
 id TEXT PRIMARY KEY, created_at INTEGER NOT NULL,
 name TEXT NOT NULL, organization TEXT NOT NULL, email TEXT NOT NULL,
 phone TEXT NOT NULL DEFAULT '', program TEXT NOT NULL, message TEXT NOT NULL,
 consent_version TEXT NOT NULL, request_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS deliveries (
 inquiry_id TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
 recipient TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
 attempts INTEGER NOT NULL DEFAULT 0, next_attempt INTEGER NOT NULL DEFAULT 0,
 lease_until INTEGER NOT NULL DEFAULT 0, provider_id TEXT,
 PRIMARY KEY (inquiry_id, recipient)
);
CREATE INDEX IF NOT EXISTS delivery_retry ON deliveries(status, next_attempt, lease_until);
CREATE INDEX IF NOT EXISTS inquiry_retention ON inquiries(created_at);
