import { eq } from 'drizzle-orm';

import { clients } from '@/commons/database/clients';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { useCase } from '@/utils/use-case';

export type UpdateClientRequest = {
    id: string;
    name?: string;
    email?: string;
};

export const updateClientUseCase = useCase(({ database }) => {
    return async (request: UpdateClientRequest) => {
        const [row] = await database
            .update(clients)
            .set({
                ...(request.name ? { name: request.name } : {}),
                ...(request.email ? { email: request.email } : {}),
                updatedAt: new Date(),
            })
            .where(eq(clients.id, request.id))
            .returning();
        if (!row) throw new NotFoundError('Client', request.id);
        return {
            id: row.id,
            name: row.name,
            email: row.email,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
        };
    };
});
