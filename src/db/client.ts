import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { resolvedEnv } from '../config/load-env';
import * as schema from './schema';

export const pool = new Pool({
  connectionString: resolvedEnv.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
