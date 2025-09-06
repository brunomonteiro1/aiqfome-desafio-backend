import { fakeStoreClient } from '@/gateway/providers/fake-store/client/fake-store-client';
import { service } from '@/utils/service';

export type Product = {
    id: number;
    title: string;
    description?: string;
    image: string;
    price: number;
    rating?: { rate: number; count: number };
};

/**
 * Service: Fetch a product from the catalog provider by id.
 * Wrapped with `service` for consistency with other services, even without DB.
 */
export const getProductById = service(() => {
    return async (productId: string): Promise<Product | null> => {
        return fakeStoreClient.getProductById(productId);
    };
});
