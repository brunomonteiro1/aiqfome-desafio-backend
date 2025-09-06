import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { ClientSchema } from '../../commons/schemas';

import { getClientByIdUseCase } from '@/features/client/get-client-by-id-use-case';
import { controller } from '@/utils/api/controller';

export const getClientByIdController = controller({
    endpoint: {
        method: 'get',
        path: '/clients/:id',
        description: 'Get client by id',
        parameters: parametersBuilder()
            .addPath('id', z.string().uuid())
            .build(),
        response: ClientSchema,
    },
    handler: async ({ path }) => ({
        body: await getClientByIdUseCase(path.id),
    }),
});
