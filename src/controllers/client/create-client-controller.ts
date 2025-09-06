import { parametersBuilder } from '@zodios/core';

import { ClientSchema, CreateClientRequestSchema } from '../../commons/schemas';

import { createClientUseCase } from '@/features/client/create-client-use-case';
import { controller } from '@/utils/api/controller';
import { StatusCode } from '@/utils/api/status-code';

export const createClientController = controller({
    endpoint: {
        method: 'post',
        path: '/clients',
        description: 'Create a client',
        parameters: parametersBuilder()
            .addBody(CreateClientRequestSchema)
            .build(),
        response: ClientSchema,
    },
    handler: async ({ body }) => ({
        status: StatusCode.CREATED,
        body: await createClientUseCase(body),
    }),
});
