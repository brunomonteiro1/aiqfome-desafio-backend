import { parametersBuilder } from '@zodios/core';
import { z } from 'zod';

import { deleteClientUseCase } from '@/features/client/delete-client-use-case';
import { controller } from '@/utils/api/controller';
import { StatusCode } from '@/utils/api/status-code';

export const deleteClientController = controller({
    endpoint: {
        method: 'delete',
        path: '/clients/:id',
        description: 'Delete client',
        parameters: parametersBuilder()
            .addPath('id', z.string().uuid())
            .build(),
        response: z.never(),
    },
    handler: async ({ path }) => {
        await deleteClientUseCase(path.id);
        return {
            status: StatusCode.NO_CONTENT,
            body: { message: '' },
        };
    },
});
