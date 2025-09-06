import { sql } from 'drizzle-orm';

import { drizzleDatabase } from '@/commons/database/drizzle-database';

export const truncateDatabaseTables = async () => {
    const result = await drizzleDatabase.execute(sql`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'aiqfome'
    `);

    const tableNames = result.rows.map((row) => row.table_name) as string[];

    for (const tableName of tableNames) {
        await drizzleDatabase.execute(
            sql`TRUNCATE TABLE aiqfome.${sql.identifier(tableName)} CASCADE`
        );
    }
};
