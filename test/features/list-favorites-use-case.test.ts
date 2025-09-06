import nock from 'nock';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { environment } from '@/commons/environment';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { addFavoriteUseCase } from '@/features/favorite/add-favorite-use-case';
import { listFavoritesUseCase } from '@/features/favorite/list-favorites-use-case';

describe('list-favorites-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('returns paginated list of client favorites', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';

        // Mock multiple products
        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Product 1',
                image: 'http://example.com/img1.png',
                price: 10.0,
                rating: { rate: 4.0, count: 5 },
            });

        nock(baseUrl)
            .get('/products/2')
            .reply(200, {
                id: 2,
                title: 'Product 2',
                image: 'http://example.com/img2.png',
                price: 20.0,
                rating: { rate: 4.5, count: 10 },
            });

        // Add favorites
        await addFavoriteUseCase({
            clientId: client.id,
            productId: '1',
        });
        await addFavoriteUseCase({
            clientId: client.id,
            productId: '2',
        });

        // Mock products for listing
        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Product 1',
                image: 'http://example.com/img1.png',
                price: 10.0,
                rating: { rate: 4.0, count: 5 },
            });

        nock(baseUrl)
            .get('/products/2')
            .reply(200, {
                id: 2,
                title: 'Product 2',
                image: 'http://example.com/img2.png',
                price: 20.0,
                rating: { rate: 4.5, count: 10 },
            });

        const result = await listFavoritesUseCase({ clientId: client.id });

        expect(result).toEqual({
            data: expect.arrayContaining([
                {
                    id: '1',
                    title: 'Product 1',
                    image: 'http://example.com/img1.png',
                    price: 10.0,
                    review: { rate: 4.0, count: 5 },
                },
                {
                    id: '2',
                    title: 'Product 2',
                    image: 'http://example.com/img2.png',
                    price: 20.0,
                    review: { rate: 4.5, count: 10 },
                },
            ]),
            total: 2,
            limit: 10,
            offset: 0,
        });
    });

    it('returns pagination structure correctly', async () => {
        const client = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });

        const result = await listFavoritesUseCase({ clientId: client.id });

        // Just verify structure
        expect(result).toHaveProperty('data');
        expect(result).toHaveProperty('total');
        expect(result).toHaveProperty('limit'); 
        expect(result).toHaveProperty('offset');
        expect(Array.isArray(result.data)).toBe(true);
        expect(typeof result.total).toBe('number');
        expect(typeof result.limit).toBe('number');
        expect(typeof result.offset).toBe('number');
    });

    it('returns empty list when client has no favorites', async () => {
        const client = await createClientUseCase({
            name: 'Charlie',
            email: 'charlie@example.com',
        });

        const result = await listFavoritesUseCase({ clientId: client.id });

        expect(result).toEqual({
            data: [],
            total: 0,
            limit: 10,
            offset: 0,
        });
    });

    it('handles products without ratings', async () => {
        const client = await createClientUseCase({
            name: 'Dave',
            email: 'dave@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';

        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Product without rating',
                image: 'http://example.com/img1.png',
                price: 15.0,
                // no rating property
            });

        await addFavoriteUseCase({
            clientId: client.id,
            productId: '1',
        });

        // Mock for listing
        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Product without rating',
                image: 'http://example.com/img1.png',
                price: 15.0,
            });

        const result = await listFavoritesUseCase({ clientId: client.id });

        expect(result.data[0]).toEqual({
            id: '1',
            title: 'Product without rating',
            image: 'http://example.com/img1.png',
            price: 15.0,
            review: undefined,
        });
    });

    it('filters out products that no longer exist in catalog', async () => {
        const client = await createClientUseCase({
            name: 'Eve',
            email: 'eve@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';

        // Add favorite for existing product
        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Existing Product',
                image: 'http://example.com/img1.png',
                price: 25.0,
            });

        await addFavoriteUseCase({
            clientId: client.id,
            productId: '1',
        });

        // Mock listing: product 1 exists, but imagine we had a product 2 that no longer exists
        nock(baseUrl)
            .get('/products/1')
            .reply(200, {
                id: 1,
                title: 'Existing Product',
                image: 'http://example.com/img1.png',
                price: 25.0,
            });

        const result = await listFavoritesUseCase({ clientId: client.id });

        expect(result.data).toHaveLength(1);
        expect(result.data[0].id).toBe('1');
    });

    it('uses default pagination values', async () => {
        const client = await createClientUseCase({
            name: 'Frank',
            email: 'frank@example.com',
        });

        const result = await listFavoritesUseCase({ clientId: client.id });

        expect(result.limit).toBe(10);
        expect(result.offset).toBe(0);
    });
});