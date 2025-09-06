import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

import { environment } from '../environment';

import * as schema from './drizzle-schemas';

const ssl = ['local', 'test'].includes(environment.env)
    ? false
    : { rejectUnauthorized: false };

export const connectionPool = new pg.Pool({
    connectionString: environment.database.url,
    ssl,
});

export const drizzleDatabase = drizzle({ client: connectionPool, schema });
