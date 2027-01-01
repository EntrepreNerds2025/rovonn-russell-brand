-- Use a dedicated database for the personal site only. No studio or CRM tables.
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  topic TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  consent INTEGER NOT NULL DEFAULT 1 CHECK (consent = 1),
  notification TEXT NOT NULL DEFAULT 'pending' CHECK (notification IN ('pending','accepted'))
);
CREATE INDEX IF NOT EXISTS inquiries_time ON inquiries(created_at);
CREATE INDEX IF NOT EXISTS inquiries_sender ON inquiries(email, created_at);
