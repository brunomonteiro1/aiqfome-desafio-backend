import { count, eq } from 'drizzle-orm';
import { z } from 'zod';

import type { FavoriteProduct } from './add-favorite-use-case';

import { clientFavorites } from '@/commons/database/client-favorites';
import { getProductById } from '@/services/get-product-by-id';
import { PageableSchema } from '@/utils/api/schemas';
import { Page } from '@/utils/api/types';
import { useCase } from '@/utils/use-case';

export const ListFavoritesSchema = PageableSchema;

export const listFavoritesUseCase = useCase(({ database }) => {
    return async (
        params: { clientId: string } & z.infer<typeof ListFavoritesSchema>
    ): Promise<Page<FavoriteProduct>> => {
        const { clientId, limit = 10, offset = 0 } = params;

        const rows = await database.query.clientFavorites.findMany({
            where: (fields, operators) =>
                operators.eq(fields.clientId, clientId),
            limit,
            offset,
        });

        const [{ count: total }] = await database
            .select({ count: count() })
            .from(clientFavorites)
            .where(eq(clientFavorites.clientId, clientId));

        const items = await Promise.all(
            rows.map(async (r) => {
                const p = await getProductById(r.productId);
                if (!p) return null;
                return {
                    id: String(p.id),
                    title: p.title,
                    image: p.image,
                    price: p.price,
                    review: p.rating
                        ? { rate: p.rating.rate, count: p.rating.count }
                        : undefined,
                };
            })
        );

        const data = items.filter(Boolean) as FavoriteProduct[];

        return { data, total, limit, offset };
    };
});
