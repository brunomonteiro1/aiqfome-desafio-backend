import { z } from 'zod';

export const PageSchema = <T extends z.ZodType>(itemSchema: T) =>
    z.object({
        data: z.array(itemSchema),
        total: z.number().positive(),
        limit: z.number().positive(),
        offset: z.number().gte(0),
    });

export const PageableSchema = z.object({
    limit: z.coerce.number().min(1).max(100).optional(),
    offset: z.coerce.number().min(0).optional(),
});
