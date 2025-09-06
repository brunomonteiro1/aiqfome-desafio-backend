import nock from 'nock';
import { describe, expect, it } from 'vitest';

import { getProductById } from '@/services/get-product-by-id';

const BASE = process.env.FAKE_STORE_BASE_URL || 'https://fakestoreapi.com';

describe('get-product-by-id service', () => {
    it('returns product when found (200)', async () => {
        const productId = '10';
        const payload = {
            id: Number(productId),
            title: 'Cool Jacket',
            image: 'http://example.com/jacket.png',
            price: 129.9,
            rating: { rate: 4.2, count: 37 },
        };

        nock(BASE).get(`/products/${productId}`).reply(200, payload);

        const result = await getProductById(productId);
        expect(result).toEqual(payload);
    });

    it('returns null for 404 not found', async () => {
        const productId = '9999';
        nock(BASE)
            .get(`/products/${productId}`)
            .reply(404, { message: 'Not found' });

        const result = await getProductById(productId);
        expect(result).toBeNull();
    });

    it('propagates non-404 errors', async () => {
        const productId = '500';
        nock(BASE)
            .get(`/products/${productId}`)
            .reply(500, { message: 'oops' });

        await expect(getProductById(productId)).rejects.toBeDefined();
    });
});
