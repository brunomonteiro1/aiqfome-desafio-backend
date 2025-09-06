import nock from 'nock';
import { describe, expect, it } from 'vitest';

import { FakeStoreClient } from '@/gateway/providers/fake-store/client/fake-store-client';

const BASE = process.env.FAKE_STORE_BASE_URL || 'https://fakestoreapi.com';

describe('FakeStoreClient', () => {
    const client = new FakeStoreClient();

    it('getProductById: returns product on 200', async () => {
        const productId = '3';
        const payload = {
            id: Number(productId),
            title: 'Shirt',
            image: 'http://example.com/shirt.png',
            price: 39.9,
            rating: { rate: 4.7, count: 12 },
        };

        nock(BASE).get(`/products/${productId}`).reply(200, payload);

        const product = await client.getProductById(productId);
        expect(product).toEqual(payload);
    });

    it('getProductById: returns null on 404', async () => {
        const productId = '99999';
        nock(BASE).get(`/products/${productId}`).reply(404, { message: 'Not found' });

        const product = await client.getProductById(productId);
        expect(product).toBeNull();
    });

    it('getProductById: propagates non-404 errors', async () => {
        const productId = '500';
        nock(BASE).get(`/products/${productId}`).reply(500, { message: 'oops' });

        await expect(client.getProductById(productId)).rejects.toBeDefined();
    });
});

