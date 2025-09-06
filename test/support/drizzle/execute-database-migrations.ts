import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { drizzleDatabase } from '@/commons/database/drizzle-database';

export const executeDatabaseMigrations = async () => {
    await migrate(drizzleDatabase, {
        migrationsFolder: 'drizzle',
        migrationsSchema: 'drizzle',
        migrationsTable: 'migrations',
    });
};
