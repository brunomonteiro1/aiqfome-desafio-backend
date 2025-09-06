import { parametersBuilder } from '@zodios/core';

import { apiReadinessCheck } from '@/commons/infra/api-readiness-check';
import { ApiReadinessCheckSchema } from '@/commons/infra/schemas';
import { controller } from '@/utils/api/controller';
import { StatusCode } from '@/utils/api/status-code';

export const readinessController = controller({
    auth: 'NONE',
    endpoint: {
        method: 'get',
        path: '/readiness',
        description: 'Verify the readiness status of the API',
        parameters: parametersBuilder().build(),
        response: ApiReadinessCheckSchema,
    },
    handler: async () => {
        const check = await apiReadinessCheck();

        return {
            status:
                check.status === 'UP'
                    ? StatusCode.OK
                    : StatusCode.SERVICE_UNAVAILABLE,
            body: check,
        };
    },
});
