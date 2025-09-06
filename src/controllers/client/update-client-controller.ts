import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { ClientSchema, UpdateClientRequestSchema } from '../../commons/schemas';

import { updateClientUseCase } from '@/features/client/update-client-use-case';
import { controller } from '@/utils/api/controller';

export const updateClientController = controller({
    endpoint: {
        method: 'put',
        path: '/clients/:id',
        description: 'Update client',
        parameters: parametersBuilder()
            .addPath('id', z.string().uuid())
            .addBody(UpdateClientRequestSchema)
            .build(),
        response: ClientSchema,
    },
    handler: async ({ path, body }) => ({
        body: await updateClientUseCase({ id: path.id, ...body }),
    }),
});
