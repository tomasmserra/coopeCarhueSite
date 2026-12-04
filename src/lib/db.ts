import 'dotenv/config';
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';

const { Pool, types } = pg;

// Parse PostgreSQL NUMERIC (1700) as JavaScript float numbers
types.setTypeParser(1700, (val: string) => (val === null ? null : parseFloat(val)));

interface PgPoolCache {
  pool: pg.Pool | null;
  promise: Promise<pg.Pool> | null;
  lastFailure: number;
  schemaInitialized: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var pgPoolCache: PgPoolCache | undefined;
}

const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URI ||
  'postgresql://coop_user:coop_pass@127.0.0.1:5433/cooperativa_carhue';

const RETRY_COOLDOWN_MS = 10000; // 10 seconds cooldown between reconnection attempts when offline

let cached = global.pgPoolCache;

if (!cached) {
  cached = global.pgPoolCache = {
    pool: null,
    promise: null,
    lastFailure: 0,
    schemaInitialized: false,
  };
}

/**
 * Initializes the database tables and indexes from schema.sql
 */
async function initializeSchema(pool: pg.Pool) {
  if (cached!.schemaInitialized) return;

  try {
    const schemaPath = path.resolve(process.cwd(), 'src/db/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, 'utf8');
      await pool.query(sql);
      cached!.schemaInitialized = true;
      console.log('[Database] Esquema PostgreSQL verificado e inicializado exitosamente');
    }
  } catch (err: any) {
    console.warn('[Database] Advertencia al inicializar esquema PostgreSQL:', err.message);
  }
}

/**
 * Singleton database connection helper for PostgreSQL with connection pooling.
 * Enforces a single Pool instance across server-side executions and hot-reloads.
 */
export async function connectDB(): Promise<pg.Pool> {
  if (cached!.pool) {
    return cached!.pool;
  }

  const now = Date.now();
  if (now - cached!.lastFailure < RETRY_COOLDOWN_MS) {
    throw new Error('PostgreSQL temporalmente no disponible (cooldown activo)');
  }

  if (!cached!.promise) {
    const poolConfig: pg.PoolConfig = {
      connectionString: DATABASE_URL,
      max: parseInt(process.env.PG_POOL_MAX || '20', 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 3000,
    };

    const newPool = new Pool(poolConfig);

    newPool.on('error', (err) => {
      console.error('[Database] Error inesperado en cliente inactivo de PostgreSQL pool:', err);
    });

    cached!.promise = (async () => {
      // Test connection with a fast heartbeat query
      const client = await newPool.connect();
      try {
        const res = await client.query('SELECT current_database() as db_name, version()');
        console.log(`[Database] PostgreSQL conectado exitosamente a: ${res.rows[0]?.db_name}`);
      } finally {
        client.release();
      }

      await initializeSchema(newPool);
      cached!.lastFailure = 0;
      return newPool;
    })();
  }

  try {
    cached!.pool = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    cached!.pool = null;
    cached!.lastFailure = Date.now();
    console.warn('[Database] Error al conectar con PostgreSQL (usando fallback si aplica):', (e as Error).message);
    throw e;
  }

  return cached!.pool;
}

/**
 * Execute a SQL query with parameters using the connection pool
 */
export async function query<R extends pg.QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<pg.QueryResult<R>> {
  const pool = await connectDB();
  return pool.query<R>(text, params);
}

export default connectDB;
