import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { FavoriteProductSchema } from '../../commons/schemas';

import {
    ListFavoritesSchema,
    listFavoritesUseCase,
} from '@/features/favorite/list-favorites-use-case';
import { controller } from '@/utils/api/controller';
import { PageSchema } from '@/utils/api/schemas';

export const listFavoritesController = controller({
    endpoint: {
        method: 'get',
        path: '/clients/:clientId/favorites',
        description: 'List client favorites',
        parameters: parametersBuilder()
            .addPath('clientId', z.string().uuid())
            .addQueries(ListFavoritesSchema.shape)
            .build(),
        response: PageSchema(FavoriteProductSchema),
    },
    handler: async ({ path, query }) => ({
        body: await listFavoritesUseCase({ clientId: path.clientId, ...query }),
    }),
});
