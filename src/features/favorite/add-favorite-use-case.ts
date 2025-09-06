import { clientFavorites } from '@/commons/database/client-favorites';
import { ValidationError } from '@/commons/errors/validation-error';
import { getClientByIdUseCase } from '@/features/client/get-client-by-id-use-case';
import { getProductById } from '@/services/get-product-by-id';
import { useCase } from '@/utils/use-case';

export type AddFavoriteRequest = {
    clientId: string;
    productId: string;
};

export type FavoriteProduct = {
    id: string;
    title: string;
    image: string;
    price: number;
    review?: { rate: number; count: number };
};

export const addFavoriteUseCase = useCase(({ database }) => {
    return async (request: AddFavoriteRequest): Promise<FavoriteProduct> => {
        await getClientByIdUseCase(request.clientId);
        const product = await getProductById(request.productId);
        if (!product) {
            throw new ValidationError('Product not found');
        }

        await database.insert(clientFavorites).values({
            clientId: request.clientId,
            productId: request.productId,
        });

        return {
            id: String(product.id),
            title: product.title,
            image: product.image,
            price: product.price,
            review: product.rating
                ? { rate: product.rating.rate, count: product.rating.count }
                : undefined,
        };
    };
});
