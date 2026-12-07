-- WorkFlow · PostgreSQL schema (уровень 4)
-- Все данные живут на сервере: заявки, комментарии, история, пользователи, сессии.

CREATE TABLE IF NOT EXISTS customers (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  company    TEXT NOT NULL,
  email      TEXT,
  phone      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categories (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  color      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  role          TEXT NOT NULL CHECK (role IN ('client', 'operator', 'agent', 'admin')),
  customer_id   TEXT REFERENCES customers(id) ON DELETE SET NULL,
  password_hash TEXT NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  avatar_color  TEXT NOT NULL DEFAULT '#79cee8',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS requests (
  id           TEXT PRIMARY KEY,
  number       TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  description  TEXT NOT NULL DEFAULT '',
  status       TEXT NOT NULL DEFAULT 'new'
               CHECK (status IN ('new', 'assigned', 'in-progress', 'waiting', 'escalated', 'resolved', 'closed')),
  priority     TEXT NOT NULL DEFAULT 'normal'
               CHECK (priority IN ('critical', 'high', 'normal', 'low')),
  customer_id  TEXT REFERENCES customers(id) ON DELETE SET NULL,
  category_id  TEXT REFERENCES categories(id) ON DELETE SET NULL,
  assignee_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_by   TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  due_at       TIMESTAMPTZ,
  sla_progress INTEGER NOT NULL DEFAULT 0,
  version      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS request_tags (
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  tag        TEXT NOT NULL,
  PRIMARY KEY (request_id, tag)
);

CREATE TABLE IF NOT EXISTS comments (
  id         TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  author_id  TEXT REFERENCES users(id) ON DELETE SET NULL,
  body       TEXT NOT NULL,
  internal   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS timeline (
  id          TEXT PRIMARY KEY,
  request_id  TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  author_id   TEXT REFERENCES users(id) ON DELETE SET NULL,
  author      TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS requests_customer_idx ON requests (customer_id);
CREATE INDEX IF NOT EXISTS requests_assignee_idx ON requests (assignee_id);
CREATE INDEX IF NOT EXISTS requests_status_idx ON requests (status);
CREATE INDEX IF NOT EXISTS requests_updated_idx ON requests (updated_at DESC);
CREATE INDEX IF NOT EXISTS comments_request_idx ON comments (request_id, created_at);
CREATE INDEX IF NOT EXISTS timeline_request_idx ON timeline (request_id, created_at);
CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions (expires_at);
