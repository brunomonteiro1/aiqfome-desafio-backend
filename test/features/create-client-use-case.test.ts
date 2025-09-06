import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { clients } from '@/commons/database/clients';
import { drizzleDatabase } from '@/commons/database/drizzle-database';
import { createClientUseCase } from '@/features/client/create-client-use-case';

describe('create-client-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('creates a client with unique email', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        expect(client).toEqual(
            expect.objectContaining({
                id: expect.any(String),
                name: 'Alice',
                email: 'alice@example.com',
            })
        );

        const [row] = await drizzleDatabase.select().from(clients);
        expect(row?.email).toBe('alice@example.com');
    });

    it('rejects duplicate email', async () => {
        await createClientUseCase({ name: 'Alice', email: 'dupe@example.com' });

        await expect(
            createClientUseCase({ name: 'Bob', email: 'dupe@example.com' })
        ).rejects.toBeDefined();
    });
});
