import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createClientUseCase } from '@/features/client/create-client-use-case';
import { listClientsUseCase } from '@/features/client/list-clients-use-case';

describe('list-clients-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('returns paginated list of clients', async () => {
        // Create multiple clients
        const client1 = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });
        const client2 = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });
        const client3 = await createClientUseCase({
            name: 'Charlie',
            email: 'charlie@example.com',
        });

        const result = await listClientsUseCase({});

        expect(result).toEqual({
            data: expect.arrayContaining([
                { id: client1.id, name: 'Alice', email: 'alice@example.com' },
                { id: client2.id, name: 'Bob', email: 'bob@example.com' },
                {
                    id: client3.id,
                    name: 'Charlie',
                    email: 'charlie@example.com',
                },
            ]),
            total: 3,
            limit: 10,
            offset: 0,
        });
    });

    it('applies pagination correctly', async () => {
        // Create multiple clients
        await createClientUseCase({
            name: 'Client 1',
            email: 'client1@example.com',
        });
        await createClientUseCase({
            name: 'Client 2',
            email: 'client2@example.com',
        });
        await createClientUseCase({
            name: 'Client 3',
            email: 'client3@example.com',
        });

        const result = await listClientsUseCase({ limit: 2, offset: 1 });

        expect(result.data).toHaveLength(2);
        expect(result.total).toBe(3);
        expect(result.limit).toBe(2);
        expect(result.offset).toBe(1);
    });

    it('filters by email', async () => {
        await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });
        await createClientUseCase({ name: 'Bob', email: 'bob@different.com' });

        const result = await listClientsUseCase({ email: 'alice@example.com' });

        expect(result.data).toHaveLength(1);
        expect(result.data[0].email).toBe('alice@example.com');
        expect(result.total).toBe(1);
    });

    it('returns empty list when no clients match email filter', async () => {
        await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const result = await listClientsUseCase({
            email: 'nonexistent@example.com',
        });

        expect(result.data).toHaveLength(0);
        expect(result.total).toBe(0);
    });

    it('returns empty list when no clients exist', async () => {
        const result = await listClientsUseCase({});

        expect(result).toEqual({
            data: [],
            total: 0,
            limit: 10,
            offset: 0,
        });
    });

    it('uses default pagination values', async () => {
        await createClientUseCase({
            name: 'Test',
            email: 'test@example.com',
        });

        const result = await listClientsUseCase({});

        expect(result.limit).toBe(10);
        expect(result.offset).toBe(0);
    });
});
