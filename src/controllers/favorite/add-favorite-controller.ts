import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import {
    AddFavoriteRequestSchema,
    FavoriteProductSchema,
} from '../../commons/schemas';

import { addFavoriteUseCase } from '@/features/favorite/add-favorite-use-case';
import { controller } from '@/utils/api/controller';
import { StatusCode } from '@/utils/api/status-code';

export const addFavoriteController = controller({
    endpoint: {
        method: 'post',
        path: '/clients/:clientId/favorites',
        description: 'Add favorite product to client',
        parameters: parametersBuilder()
            .addPath('clientId', z.string().uuid())
            .addBody(AddFavoriteRequestSchema)
            .build(),
        response: FavoriteProductSchema,
    },
    handler: async ({ path, body }) => ({
        status: StatusCode.CREATED,
        body: await addFavoriteUseCase({
            clientId: path.clientId,
            productId: body.productId,
        }),
    }),
});
