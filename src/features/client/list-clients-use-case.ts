import { count, eq } from 'drizzle-orm';
import { z } from 'zod';

import { ClientSchema } from '../../commons/schemas';

import { clients } from '@/commons/database/clients';
import { PageableSchema } from '@/utils/api/schemas';
import { Page } from '@/utils/api/types';
import { useCase } from '@/utils/use-case';

export const ListClientsSchema = PageableSchema.extend({
    email: z.string().email().optional(),
});

export type ClientDto = z.infer<typeof ClientSchema>;

export const listClientsUseCase = useCase(({ database }) => {
    return async (
        params: z.infer<typeof ListClientsSchema>
    ): Promise<Page<ClientDto>> => {
        const { limit = 10, offset = 0, email } = params;

        const rows = email
            ? await database.query.clients.findMany({
                  limit,
                  offset,
                  where: (fields, operators) =>
                      operators.eq(fields.email, email),
              })
            : await database.query.clients.findMany({ limit, offset });

        const countQuery = database.select({ count: count() }).from(clients);
        const [{ count: total }] = email
            ? await countQuery.where(eq(clients.email, email))
            : await countQuery;

        const data = rows.map((r) => ({
            id: r.id,
            name: r.name,
            email: r.email,
        }));

        return { data, total, limit, offset };
    };
});
