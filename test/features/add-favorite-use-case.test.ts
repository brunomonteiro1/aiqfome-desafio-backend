import nock from 'nock';
import { describe, expect, it } from 'vitest';

import { environment } from '@/commons/environment';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { addFavoriteUseCase } from '@/features/favorite/add-favorite-use-case';

describe('add-favorite-use-case', () => {
    it('adds a favorite product after validating in catalog', async () => {
        const client = await createClientUseCase({
            name: 'Carol',
            email: 'carol@example.com',
        });

        const productId = 1;

        nock(
            environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com'
        )
            .get(`/products/${productId}`)
            .reply(200, {
                id: productId,
                title: 'Test Product',
                image: 'http://example.com/img.png',
                price: 9.9,
                rating: { rate: 4.5, count: 10 },
            });

        const result = await addFavoriteUseCase({
            clientId: client.id,
            productId: String(productId),
        });

        expect(result).toEqual(
            expect.objectContaining({
                id: String(productId),
                title: 'Test Product',
                image: 'http://example.com/img.png',
                price: 9.9,
                review: { rate: 4.5, count: 10 },
            })
        );
    });

    it('prevents duplicate favorites for the same client', async () => {
        const client = await createClientUseCase({
            name: 'Dave',
            email: 'dave@example.com',
        });

        const productId = 2;

        nock(process.env.FAKE_STORE_BASE_URL || 'https://fakestoreapi.com')
            .get(`/products/${productId}`)
            .times(1)
            .reply(200, {
                id: productId,
                title: 'Another Product',
                image: 'http://example.com/img2.png',
                price: 19.9,
            });

        await addFavoriteUseCase({
            clientId: client.id,
            productId: String(productId),
        });

        await expect(
            addFavoriteUseCase({
                clientId: client.id,
                productId: String(productId),
            })
        ).rejects.toBeDefined();
    });
});
