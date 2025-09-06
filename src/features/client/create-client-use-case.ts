import { clients } from '@/commons/database/clients';
import { useCase } from '@/utils/use-case';

export type CreateClientRequest = { name: string; email: string };

export type ClientResponse = {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
};

export const createClientUseCase = useCase(({ database }) => {
    return async (request: CreateClientRequest): Promise<ClientResponse> => {
        const [row] = await database
            .insert(clients)
            .values({ name: request.name, email: request.email })
            .returning();
        return {
            id: row.id,
            name: row.name,
            email: row.email,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
        };
    };
});
