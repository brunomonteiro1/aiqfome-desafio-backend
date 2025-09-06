import { createAppAxiosInstance } from '@/commons/create-app-axios-instance';
import { logger } from '@/commons/logger';

export type FakeStoreProduct = {
    id: number;
    title: string;
    description?: string;
    image: string;
    price: number;
    rating?: { rate: number; count: number };
};

const BASE_URL = process.env.FAKE_STORE_BASE_URL || 'https://fakestoreapi.com';

const http = createAppAxiosInstance({
    name: 'fake-store',
    config: { 
        baseURL: BASE_URL,
        timeout: 10000, // 10 seconds timeout
    },
    logger: { level: 'info' }, // Log at info level instead of debug for better visibility
});

export class FakeStoreClient {
    async getProductById(id: string): Promise<FakeStoreProduct | null> {
        const startTime = Date.now();
        
        try {
            logger.info('fake-store-get-product-start', {
                productId: id,
                baseUrl: BASE_URL
            });

            const res = await http.get(`/products/${id}`);
            const duration = Date.now() - startTime;
            const product = res.data as FakeStoreProduct;

            logger.info('fake-store-get-product-success', {
                productId: id,
                duration: `${duration}ms`,
                productTitle: product.title,
                productPrice: product.price
            });

            return product;
        } catch (err: unknown) {
            const duration = Date.now() - startTime;
            
            if (err && typeof err === 'object' && 'response' in err) {
                const errorWithResponse = err as {
                    response?: { status?: number; statusText?: string };
                };
                
                if (errorWithResponse.response?.status === 404) {
                    logger.info('fake-store-get-product-not-found', {
                        productId: id,
                        duration: `${duration}ms`,
                        statusCode: 404
                    });
                    return null;
                }

                logger.error('fake-store-get-product-error', {
                    productId: id,
                    duration: `${duration}ms`,
                    statusCode: errorWithResponse.response?.status,
                    statusText: errorWithResponse.response?.statusText,
                    error: err instanceof Error ? {
                        name: err.name,
                        message: err.message
                    } : err
                });
            } else {
                logger.error('fake-store-get-product-error', {
                    productId: id,
                    duration: `${duration}ms`,
                    error: err instanceof Error ? {
                        name: err.name,
                        message: err.message,
                        stack: err.stack
                    } : err
                });
            }
            
            throw err;
        }
    }
}

export const fakeStoreClient = new FakeStoreClient();
