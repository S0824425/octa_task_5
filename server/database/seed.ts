import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { hashPassword } from '../utils/password.ts'
import { getPool } from '../utils/db.ts'


const SEED_FILE = fileURLToPath(new URL('./seed-data.json', import.meta.url))
const SCHEMA = readFileSync(fileURLToPath(new URL('./schema.sql', import.meta.url)), 'utf8')

interface SeedUser {
  id: string
  name: string
  email: string
  role: 'client' | 'operator' | 'agent' | 'admin'
  customerId: string | null
  password: string
  active?: boolean
  avatarColor?: string
}

/** Учётки для локальной разработки: пароль workflow у всех. */
export const seedUsers: SeedUser[] = [
  { id: 'u-1', name: 'Брунгильда Б.', email: 'b.brungildovna@workflow.ru', role: 'operator', customerId: null, password: 'workflow', avatarColor: '#79cee8' },
  { id: 'u-2', name: 'Игорь С.', email: 'i.s@workflow.ru', role: 'agent', customerId: null, password: 'workflow', avatarColor: '#bbb6ff' },
  { id: 'u-3', name: 'Анна П.', email: 'a.p@workflow.ru', role: 'agent', customerId: null, password: 'workflow', avatarColor: '#80e1b3' },
  { id: 'u-4', name: 'Мария Д.', email: 'm.d@workflow.ru', role: 'agent', customerId: null, password: 'workflow', avatarColor: '#ffd482' },
  { id: 'u-5', name: 'Артём К.', email: 'a.k@workflow.ru', role: 'agent', customerId: null, password: 'workflow', avatarColor: '#ff91ae' },
  { id: 'u-6', name: 'Оператор', email: 'operator@workflow.ru', role: 'operator', customerId: null, password: 'workflow', avatarColor: '#79cee8' },
  { id: 'u-admin', name: 'Администратор', email: 'admin@workflow.ru', role: 'admin', customerId: null, password: 'workflow', avatarColor: '#c548ab' },
  { id: 'u-client', name: 'Брунгильда Брунгильдовна', email: 'client@workflow.ru', role: 'client', customerId: 'c-1', password: 'workflow', avatarColor: '#79cee8' },
  { id: 'u-client-2', name: 'Марк Левин', email: 'client2@workflow.ru', role: 'client', customerId: 'c-2', password: 'workflow', avatarColor: '#bbb6ff' },
  { id: 'u-disabled', name: 'Деактивированный сотрудник', email: 'disabled@workflow.ru', role: 'agent', customerId: null, password: 'workflow', active: false, avatarColor: '#8e88a8' }
]

interface SeedData {
  customers: Array<{ id: string; name: string; company: string | null; email: string | null; phone: string | null }>
  categories: Array<{ id: string; name: string; color: string | null }>
  requests: Array<{
    id: string
    number: string
    title: string
    description: string | null
    status: string
    priority: string
    customer_id: string | null
    category_id: string | null
    assignee_id: string | null
    created_by: string | null
    created_at: string
    updated_at: string
    due_at: string | null
    sla_progress: number
    tags: string[]
  }>
  timeline: Array<{
    id: string
    request_id: string
    type: string
    title: string
    description: string | null
    author_id: string | null
    author: string
    created_at: string
  }>
  comments: Array<{
    id: string
    request_id: string
    author_id: string | null
    body: string
    internal: boolean
    created_at: string
  }>
}

export function loadSeedData(): SeedData {
  return JSON.parse(readFileSync(SEED_FILE, 'utf8')) as SeedData
}

export async function seedDatabase(): Promise<void> {
  const data = loadSeedData()
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query(SCHEMA)
    await client.query('BEGIN')
    await client.query('TRUNCATE sessions, timeline, comments, request_tags, requests, users, customers, categories CASCADE')

    for (const customer of data.customers) {
      await client.query('INSERT INTO customers (id, name, company, email, phone) VALUES ($1,$2,$3,$4,$5)', [
        customer.id,
        customer.name,
        customer.company ?? customer.name,
        customer.email,
        customer.phone
      ])
    }

    for (const category of data.categories) {
      await client.query('INSERT INTO categories (id, name, color) VALUES ($1,$2,$3)', [
        category.id,
        category.name,
        category.color
      ])
    }

    for (const user of seedUsers) {
      await client.query(
        'INSERT INTO users (id, name, email, role, customer_id, password_hash, is_active, avatar_color) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [
          user.id,
          user.name,
          user.email,
          user.role,
          user.customerId,
          hashPassword(user.password),
          user.active !== false,
          user.avatarColor ?? '#79cee8'
        ]
      )
    }

    for (const request of data.requests) {
      await client.query(
        `INSERT INTO requests (id, number, title, description, status, priority, customer_id, category_id, assignee_id, created_by, created_at, updated_at, due_at, sla_progress)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          request.id,
          request.number,
          request.title,
          request.description ?? '',
          request.status,
          request.priority,
          request.customer_id,
          request.category_id,
          request.assignee_id,
          request.created_by ?? 'u-6',
          request.created_at,
          request.updated_at,
          request.due_at,
          request.sla_progress ?? 0
        ]
      )

      for (const tag of request.tags ?? []) {
        await client.query('INSERT INTO request_tags (request_id, tag) VALUES ($1,$2) ON CONFLICT DO NOTHING', [request.id, tag])
      }
    }

    for (const item of data.timeline) {
      await client.query(
        'INSERT INTO timeline (id, request_id, type, title, description, author_id, author, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [item.id, item.request_id, item.type, item.title, item.description, item.author_id, item.author, item.created_at]
      )
    }

    for (const comment of data.comments) {
      await client.query(
        'INSERT INTO comments (id, request_id, author_id, body, internal, created_at) VALUES ($1,$2,$3,$4,$5,$6)',
        [comment.id, comment.request_id, comment.author_id, comment.body, comment.internal, comment.created_at]
      )
    }

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
    await pool.end()
  }
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('server/database/seed.ts')) {
  seedDatabase()
    .then(() => {
      console.log('WorkFlow database seeded.')
      process.exit(0)
    })
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}


