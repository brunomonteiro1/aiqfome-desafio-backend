import { parametersBuilder } from '@zodios/core';

import { ClientSchema } from '../../commons/schemas';

import {
    ListClientsSchema,
    listClientsUseCase,
} from '@/features/client/list-clients-use-case';
import { controller } from '@/utils/api/controller';
import { PageSchema } from '@/utils/api/schemas';

export const listClientsController = controller({
    endpoint: {
        method: 'get',
        path: '/clients',
        description: 'List clients',
        parameters: parametersBuilder()
            .addQueries(ListClientsSchema.shape)
            .build(),
        response: PageSchema(ClientSchema),
    },
    handler: async ({ query }) => ({
        body: await listClientsUseCase(query),
    }),
});
