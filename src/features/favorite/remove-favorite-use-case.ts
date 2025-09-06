import { and, eq } from 'drizzle-orm';

import { clientFavorites } from '@/commons/database/client-favorites';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { getClientByIdUseCase } from '@/features/client/get-client-by-id-use-case';
import { useCase } from '@/utils/use-case';

export const removeFavoriteUseCase = useCase(({ database }) => {
    return async (params: { clientId: string; productId: string }) => {
        await getClientByIdUseCase(params.clientId);

        const result = await database
            .delete(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, params.clientId),
                    eq(clientFavorites.productId, params.productId)
                )
            )
            .returning({ productId: clientFavorites.productId });

        if (result.length === 0) {
            throw new NotFoundError(
                'Produto favorito',
                `${params.clientId}:${params.productId}`
            );
        }

        return {
            clientId: params.clientId,
            productId: params.productId,
        };
    };
});
