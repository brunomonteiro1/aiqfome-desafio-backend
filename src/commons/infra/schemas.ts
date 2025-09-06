import { z } from 'zod';

export const StatusSchema = z.enum(['UP', 'DOWN']);

export const ApiReadinessCheckSchema = z.object({
    status: StatusSchema,
    errors: z.array(
        z.object({
            service: z.string(),
            message: z.string(),
        })
    ),
});
