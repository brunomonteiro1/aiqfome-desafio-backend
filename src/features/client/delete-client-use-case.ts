import { eq } from 'drizzle-orm';

import { clientFavorites } from '@/commons/database/client-favorites';
import { clients } from '@/commons/database/clients';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { ValidationError } from '@/commons/errors/validation-error';
import { useCase } from '@/utils/use-case';

export const deleteClientUseCase = useCase(({ database }) => {
    return async (id: string) => {
        const client = await database
            .select()
            .from(clients)
            .where(eq(clients.id, id))
            .limit(1);
        if (client.length === 0) {
            throw new NotFoundError('Cliente não encontrado', id);
        }

        const favorites = await database
            .select()
            .from(clientFavorites)
            .where(eq(clientFavorites.clientId, id))
            .limit(1);
        if (favorites.length > 0) {
            throw new ValidationError(
                'Não é possível deletar o cliente pois ele possui produtos favoritos. Remova os favoritos antes de deletar o cliente.'
            );
        }
        const [deletedClient] = await database
            .delete(clients)
            .where(eq(clients.id, id))
            .returning({ id: clients.id });

        if (!deletedClient) {
            throw new NotFoundError('client', `${id}`);
        }

        return { id: deletedClient.id };
    };
});
