import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { clients } from '@/commons/database/clients';
import { drizzleDatabase } from '@/commons/database/drizzle-database';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { updateClientUseCase } from '@/features/client/update-client-use-case';

describe('update-client-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('updates client name successfully', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const result = await updateClientUseCase({
            id: client.id,
            name: 'Alice Updated',
        });

        expect(result).toEqual({
            id: client.id,
            name: 'Alice Updated',
            email: 'alice@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });

        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client.id));
        expect(row?.name).toBe('Alice Updated');
        expect(row?.email).toBe('alice@example.com');
    });

    it('updates client email successfully', async () => {
        const client = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });

        const result = await updateClientUseCase({
            id: client.id,
            email: 'bob.updated@example.com',
        });

        expect(result).toEqual({
            id: client.id,
            name: 'Bob',
            email: 'bob.updated@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });

        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client.id));
        expect(row?.email).toBe('bob.updated@example.com');
        expect(row?.name).toBe('Bob');
    });

    it('updates both name and email successfully', async () => {
        const client = await createClientUseCase({
            name: 'Charlie',
            email: 'charlie@example.com',
        });

        const result = await updateClientUseCase({
            id: client.id,
            name: 'Charlie Updated',
            email: 'charlie.updated@example.com',
        });

        expect(result).toEqual({
            id: client.id,
            name: 'Charlie Updated',
            email: 'charlie.updated@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });

        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client.id));
        expect(row?.name).toBe('Charlie Updated');
        expect(row?.email).toBe('charlie.updated@example.com');
    });

    it('throws NotFoundError when client does not exist', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';

        await expect(
            updateClientUseCase({ id: nonExistentId, name: 'New Name' })
        ).rejects.toThrow(NotFoundError);
        await expect(
            updateClientUseCase({ id: nonExistentId, name: 'New Name' })
        ).rejects.toThrow('client not found with id');
    });

    it('rejects duplicate email', async () => {
        await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });
        const client2 = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });

        await expect(
            updateClientUseCase({ id: client2.id, email: 'alice@example.com' })
        ).rejects.toBeDefined();

        // Verify client2 wasn't changed
        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client2.id));
        expect(row?.email).toBe('bob@example.com');
    });

    it('allows updating to the same email', async () => {
        const client = await createClientUseCase({
            name: 'David',
            email: 'david@example.com',
        });

        const result = await updateClientUseCase({
            id: client.id,
            name: 'David Updated',
            email: 'david@example.com', // Same email
        });

        expect(result).toEqual({
            id: client.id,
            name: 'David Updated',
            email: 'david@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });
    });

    it('handles empty update data gracefully', async () => {
        const client = await createClientUseCase({
            name: 'Eve',
            email: 'eve@example.com',
        });

        const result = await updateClientUseCase({ id: client.id });

        expect(result).toEqual({
            id: client.id,
            name: 'Eve',
            email: 'eve@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });
    });
});
