import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { env, join, proj_root } from '$utils/index.ts';
import * as schema from './schema.ts';

export const db = drizzle(env.DATABASE_URL, { schema });

export async function migrateDatabase() {
	const migrationsFolder = join(proj_root, 'migrations');
	const startedAt = performance.now();
	console.info('[db:migrate] started', { migrationsFolder });
	await migrate(db, { migrationsFolder });
	console.info('[db:migrate] completed', { durationMs: Math.round(performance.now() - startedAt) });
}
