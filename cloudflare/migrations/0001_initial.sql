PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  category TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS companies_normalized_name_uq ON companies(normalized_name);
CREATE INDEX IF NOT EXISTS companies_phone_idx ON companies(phone);

CREATE TABLE IF NOT EXISTS workers (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  full_name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  designation TEXT,
  address TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS workers_company_idx ON workers(company_id);
CREATE INDEX IF NOT EXISTS workers_name_idx ON workers(normalized_name);
CREATE INDEX IF NOT EXISTS workers_phone_idx ON workers(phone);

CREATE TABLE IF NOT EXISTS correspondence (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES workers(id) ON DELETE SET NULL,
  direction TEXT NOT NULL CHECK(direction IN ('inbound','outbound','internal')),
  subject TEXT NOT NULL,
  reference_number TEXT,
  letter_date TEXT,
  summary TEXT,
  document_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS correspondence_company_date_idx ON correspondence(company_id, letter_date);
CREATE INDEX IF NOT EXISTS correspondence_worker_idx ON correspondence(worker_id);

CREATE TABLE IF NOT EXISTS diary_notes (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES workers(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  happened_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS diary_company_date_idx ON diary_notes(company_id, happened_at);
CREATE INDEX IF NOT EXISTS diary_worker_idx ON diary_notes(worker_id);

CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES workers(id) ON DELETE SET NULL,
  correspondence_id TEXT REFERENCES correspondence(id) ON DELETE SET NULL,
  original_name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK(byte_size >= 0),
  sha256 TEXT,
  classification TEXT NOT NULL CHECK(classification IN ('company','worker','correspondence','general')),
  uploaded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS documents_company_idx ON documents(company_id);
CREATE INDEX IF NOT EXISTS documents_worker_idx ON documents(worker_id);
CREATE INDEX IF NOT EXISTS documents_correspondence_idx ON documents(correspondence_id);

CREATE TABLE IF NOT EXISTS import_jobs (
  id TEXT PRIMARY KEY,
  original_name TEXT NOT NULL,
  object_key TEXT,
  status TEXT NOT NULL CHECK(status IN ('uploaded','processing','review','confirmed','failed')),
  detected_type TEXT CHECK(detected_type IN ('company_list','worker_list','letter','unknown')),
  total_rows INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS import_rows (
  id TEXT PRIMARY KEY,
  import_job_id TEXT NOT NULL REFERENCES import_jobs(id) ON DELETE CASCADE,
  row_number INTEGER NOT NULL,
  extracted_json TEXT NOT NULL,
  proposed_company_id TEXT REFERENCES companies(id) ON DELETE SET NULL,
  review_status TEXT NOT NULL DEFAULT 'needs_review' CHECK(review_status IN ('needs_review','accepted','rejected')),
  confidence REAL CHECK(confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  UNIQUE(import_job_id, row_number)
);
CREATE INDEX IF NOT EXISTS import_rows_job_idx ON import_rows(import_job_id, review_status);
