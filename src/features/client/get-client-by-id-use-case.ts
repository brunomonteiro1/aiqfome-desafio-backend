import { eq } from 'drizzle-orm';

import { clients } from '@/commons/database/clients';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { useCase } from '@/utils/use-case';

export const getClientByIdUseCase = useCase(({ database }) => {
    return async (id: string) => {
        const row = await database.query.clients.findFirst({
            where: eq(clients.id, id),
        });
        if (!row) throw new NotFoundError('Client', id);
        return {
            id: row.id,
            name: row.name,
            email: row.email,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
        };
    };
});
