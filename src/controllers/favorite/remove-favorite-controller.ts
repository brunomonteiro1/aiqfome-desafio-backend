import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { removeFavoriteUseCase } from '@/features/favorite/remove-favorite-use-case';
import { controller } from '@/utils/api/controller';
import { StatusCode } from '@/utils/api/status-code';

export const removeFavoriteController = controller({
    endpoint: {
        method: 'delete',
        path: '/clients/:clientId/favorites/:productId',
        description: 'Remove favorite product from client',
        parameters: parametersBuilder()
            .addPath('clientId', z.string().uuid())
            .addPath('productId', z.string().min(1))
            .build(),
        response: z.never(),
    },
    handler: async ({ path }) => {
        await removeFavoriteUseCase({
            clientId: path.clientId,
            productId: path.productId,
        });
        return { status: StatusCode.NO_CONTENT };
    },
});
