import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    out: './drizzle',
    migrations: {
        schema: 'drizzle',
        table: 'migrations',
    },
    schema: './src/commons/database/drizzle-schemas.ts',
    dialect: 'postgresql',
    dbCredentials: {
        url: 'postgres://postgres:postgres@localhost:5432/postgres',
    },
});
