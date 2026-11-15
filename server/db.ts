import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@shared/schema';

// Whether a database is configured for this deployment.
// SAMLCheck's core validator is fully functional WITHOUT a database:
// accounts, API-key management, and subscriptions require DATABASE_URL,
// but anonymous SAML validation and the public API do not.
export const isDbConfigured = !!process.env.DATABASE_URL;

let dbInstance: ReturnType<typeof drizzle> | null = null;

if (isDbConfigured) {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  dbInstance = drizzle(pool, { schema });
}

// When no database is configured, `db` is a proxy that throws a clear error
// only if an account/subscription code path actually tries to use it. The
// validator never touches it, so the app still boots and serves validations.
export const db: ReturnType<typeof drizzle> =
  dbInstance ??
  (new Proxy({} as any, {
    get() {
      throw new Error(
        'Database not configured: set DATABASE_URL to enable accounts, API keys, and subscriptions.'
      );
    },
  }) as ReturnType<typeof drizzle>);
