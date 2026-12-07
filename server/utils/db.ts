import pg from 'pg'

/**
 * Единая точка подключения к PostgreSQL.
 * Настройки берутся из переменных окружения (см. .env.example).
 */
const { Pool } = pg

declare global {
  var __workflowPool: pg.Pool | undefined
}

export function getPool(): pg.Pool {
  if (!globalThis.__workflowPool) {
    globalThis.__workflowPool = new Pool({
      host: process.env.PGHOST ?? 'localhost',
      port: Number(process.env.PGPORT ?? 5432),
      user: process.env.PGUSER ?? 'workflow',
      password: process.env.PGPASSWORD ?? 'super',
      database: process.env.PGDATABASE ?? 'workflow',
      max: 10,
      idleTimeoutMillis: 30_000
    })
  }
  return globalThis.__workflowPool
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<pg.QueryResult<T>> {
  return await getPool().query<T>(text, values as never[])
}

export async function withTransaction<T>(fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

