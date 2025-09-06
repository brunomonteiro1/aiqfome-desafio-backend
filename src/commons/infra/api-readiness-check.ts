import { sql } from 'drizzle-orm';
import { z } from 'zod';

import { drizzleDatabase } from '../database/drizzle-database';

import { ApiReadinessCheckSchema } from './schemas';

const check = async (service: string, fn: () => Promise<unknown>) => {
    return await fn()
        .then(() => null)
        .catch((error) => ({
            service,
            message: error.code,
        }));
};

type ApiReadinessCheck = z.infer<typeof ApiReadinessCheckSchema>;

export const apiReadinessCheck = async (): Promise<ApiReadinessCheck> => {
    const errors = await Promise.all([
        check('database', () => drizzleDatabase.execute(sql`SELECT 1`)),
    ]).then((errors) => errors.filter((error) => error !== null));

    const status = errors.length > 0 ? 'DOWN' : 'UP';

    return {
        status,
        errors,
    };
};
