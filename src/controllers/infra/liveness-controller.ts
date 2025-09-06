import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { StatusSchema } from '@/commons/infra/schemas';
import { controller } from '@/utils/api/controller';

export const livenessController = controller({
    auth: 'NONE',
    endpoint: {
        method: 'get',
        path: '/healthcheck',
        description: 'Check if the API is alive',
        parameters: parametersBuilder().build(),
        response: z.object({
            status: StatusSchema,
        }),
    },
    handler: async () => {
        return {
            body: {
                status: 'UP' as const,
            },
        };
    },
});
