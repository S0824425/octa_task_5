import { readFileSync } from 'node:fs'
import pg from 'pg'

const { Client } = pg
const TEST_DB = 'workflow_test'
const admin = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: process.env.PGPASSWORD ?? 'super',
  database: 'postgres'
})

await admin.connect()
await admin.query(
  `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`,
  [TEST_DB]
)
await admin.query(`DROP DATABASE IF EXISTS ${TEST_DB}`)
await admin.query(`CREATE DATABASE ${TEST_DB}`)
await admin.end()

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: process.env.PGPASSWORD ?? 'super',
  database: TEST_DB
})
await client.connect()
await client.query(readFileSync('db.db', 'utf8'))
// Тестовый сервер подключается ролью workflow — выдаём права на только что созданные объекты.
await client.query('GRANT ALL ON SCHEMA public TO workflow')
await client.query('GRANT ALL ON ALL TABLES IN SCHEMA public TO workflow')
await client.query('GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO workflow')
await client.query('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO workflow')
const { rows } = await client.query(
  'SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM requests) AS requests'
)
await client.end()
console.log(`[e2e] ${TEST_DB} ready: ${rows[0].users} users, ${rows[0].requests} requests`)

