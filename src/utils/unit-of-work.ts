import * as schema from '../commons/database/drizzle-schemas';

import type { ExtractTablesWithRelations } from 'drizzle-orm';
import type { PgTransaction } from 'drizzle-orm/pg-core';
import type { PostgresJsQueryResultHKT } from 'drizzle-orm/postgres-js';

import { drizzleDatabase } from '@/commons/database/drizzle-database';

export type DbPgTransaction = PgTransaction<
    PostgresJsQueryResultHKT,
    typeof schema,
    ExtractTablesWithRelations<typeof schema>
>;

/**
 * This module implements the Unit of Work pattern for database transactions.
 *
 * The Unit of Work pattern tracks changes made during a business transaction and
 * coordinates writing those changes to the database in a single transaction.
 *
 * By wrapping database operations in a transaction, we ensure:
 * - Atomicity: All operations either succeed together or fail together
 * - Consistency: The database remains in a valid state
 * - Isolation: Concurrent transactions don't interfere with each other
 * - Durability: Once committed, changes are permanent
 *
 * The service function below provides a convenient way to create business logic
 * that automatically runs within a database transaction.
 */
export const unitOfWork = <P, R>(
    fn: (context: { database: DbPgTransaction }) => (param: P) => Promise<R>
) => {
    return async (param: P) => {
        return await drizzleDatabase.transaction(async (tx) => {
            return await fn({ database: tx })(param);
        });
    };
};
