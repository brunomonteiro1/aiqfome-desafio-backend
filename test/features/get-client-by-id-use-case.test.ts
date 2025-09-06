import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { NotFoundError } from '@/commons/errors/not-found-error';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { getClientByIdUseCase } from '@/features/client/get-client-by-id-use-case';

describe('get-client-by-id-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('returns client when found', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const result = await getClientByIdUseCase(client.id);

        expect(result).toEqual({
            id: client.id,
            name: 'Alice',
            email: 'alice@example.com',
            createdAt: expect.any(Date),
            updatedAt: expect.any(Date),
        });
    });

    it('throws NotFoundError when client does not exist', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';

        await expect(getClientByIdUseCase(nonExistentId)).rejects.toThrow(
            NotFoundError
        );
        await expect(getClientByIdUseCase(nonExistentId)).rejects.toThrow(
            'client not found with id'
        );
    });

    it('throws NotFoundError when client id is invalid', async () => {
        await expect(getClientByIdUseCase('invalid-uuid')).rejects.toThrow();
    });
});