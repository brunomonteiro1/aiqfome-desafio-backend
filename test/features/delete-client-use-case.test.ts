import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { clientFavorites } from '@/commons/database/client-favorites';
import { clients } from '@/commons/database/clients';
import { drizzleDatabase } from '@/commons/database/drizzle-database';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { ValidationError } from '@/commons/errors/validation-error';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { deleteClientUseCase } from '@/features/client/delete-client-use-case';

describe('delete-client-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('deletes a client successfully when no favorites exist', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const result = await deleteClientUseCase(client.id);

        expect(result).toEqual({ id: client.id });

        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client.id));
        expect(row).toBeUndefined();
    });

    it('throws NotFoundError when client does not exist', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';

        await expect(deleteClientUseCase(nonExistentId)).rejects.toThrow(
            NotFoundError
        );
    });

    it('throws ValidationError when client has favorites', async () => {
        const client = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });

        // Adiciona um favorito para o cliente
        await drizzleDatabase.insert(clientFavorites).values({
            clientId: client.id,
            productId: 'product-123',
        });

        await expect(deleteClientUseCase(client.id)).rejects.toThrow(
            ValidationError
        );
        await expect(deleteClientUseCase(client.id)).rejects.toThrow(
            'Não é possível deletar o cliente pois ele possui produtos favoritos. Remova os favoritos antes de deletar o cliente.'
        );

        // Verifica que o cliente ainda existe
        const [row] = await drizzleDatabase
            .select()
            .from(clients)
            .where(eq(clients.id, client.id));
        expect(row).toBeDefined();
    });
});
