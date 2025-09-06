import { eq, and } from 'drizzle-orm';
import nock from 'nock';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { clientFavorites } from '@/commons/database/client-favorites';
import { drizzleDatabase } from '@/commons/database/drizzle-database';
import { environment } from '@/commons/environment';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { createClientUseCase } from '@/features/client/create-client-use-case';
import { addFavoriteUseCase } from '@/features/favorite/add-favorite-use-case';
import { removeFavoriteUseCase } from '@/features/favorite/remove-favorite-use-case';

describe('remove-favorite-use-case', () => {
    beforeEach(async () => {
        // nothing here; migrations handled in global setup
    });

    afterEach(async () => {
        // tables truncated in global teardown
    });

    it('removes favorite successfully', async () => {
        const client = await createClientUseCase({
            name: 'Alice',
            email: 'alice@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';
        const productId = '1';

        // Mock product for adding favorite
        nock(baseUrl)
            .get(`/products/${productId}`)
            .reply(200, {
                id: parseInt(productId),
                title: 'Test Product',
                image: 'http://example.com/img.png',
                price: 9.9,
                rating: { rate: 4.5, count: 10 },
            });

        // Add favorite first
        await addFavoriteUseCase({
            clientId: client.id,
            productId,
        });

        // Verify favorite exists in database
        const [beforeRemoval] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client.id),
                    eq(clientFavorites.productId, productId)
                )
            );
        expect(beforeRemoval).toBeDefined();

        // Remove favorite
        const result = await removeFavoriteUseCase({
            clientId: client.id,
            productId,
        });

        expect(result).toEqual({
            clientId: client.id,
            productId,
        });

        // Verify favorite was removed from database
        const [afterRemoval] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client.id),
                    eq(clientFavorites.productId, productId)
                )
            );
        expect(afterRemoval).toBeUndefined();
    });

    it('throws NotFoundError when favorite does not exist', async () => {
        const client = await createClientUseCase({
            name: 'Bob',
            email: 'bob@example.com',
        });

        const productId = '999';

        await expect(
            removeFavoriteUseCase({
                clientId: client.id,
                productId,
            })
        ).rejects.toThrow(NotFoundError);
        await expect(
            removeFavoriteUseCase({
                clientId: client.id,
                productId,
            })
        ).rejects.toThrow('produto favorito not found with id');
    });

    it('throws NotFoundError when client does not exist', async () => {
        const nonExistentClientId = '00000000-0000-0000-0000-000000000000';
        const productId = '1';

        await expect(
            removeFavoriteUseCase({
                clientId: nonExistentClientId,
                productId,
            })
        ).rejects.toThrow(NotFoundError);
    });

    it('removes only the specific favorite for the client', async () => {
        const client1 = await createClientUseCase({
            name: 'Charlie',
            email: 'charlie@example.com',
        });
        const client2 = await createClientUseCase({
            name: 'Dave',
            email: 'dave@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';
        const productId = '1';

        // Mock product for both clients
        nock(baseUrl)
            .get(`/products/${productId}`)
            .times(2)
            .reply(200, {
                id: parseInt(productId),
                title: 'Shared Product',
                image: 'http://example.com/img.png',
                price: 15.0,
            });

        // Add favorite for both clients
        await addFavoriteUseCase({
            clientId: client1.id,
            productId,
        });
        await addFavoriteUseCase({
            clientId: client2.id,
            productId,
        });

        // Remove favorite for client1 only
        await removeFavoriteUseCase({
            clientId: client1.id,
            productId,
        });

        // Verify client1's favorite was removed
        const [client1Favorite] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client1.id),
                    eq(clientFavorites.productId, productId)
                )
            );
        expect(client1Favorite).toBeUndefined();

        // Verify client2's favorite still exists
        const [client2Favorite] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client2.id),
                    eq(clientFavorites.productId, productId)
                )
            );
        expect(client2Favorite).toBeDefined();
    });

    it('removes one favorite without affecting others for the same client', async () => {
        const client = await createClientUseCase({
            name: 'Eve',
            email: 'eve@example.com',
        });

        const baseUrl = environment.gateways.fakeStore.baseUrl || 'https://fakestoreapi.com';
        const product1Id = '1';
        const product2Id = '2';

        // Mock both products
        nock(baseUrl)
            .get(`/products/${product1Id}`)
            .reply(200, {
                id: parseInt(product1Id),
                title: 'Product 1',
                image: 'http://example.com/img1.png',
                price: 10.0,
            });

        nock(baseUrl)
            .get(`/products/${product2Id}`)
            .reply(200, {
                id: parseInt(product2Id),
                title: 'Product 2',
                image: 'http://example.com/img2.png',
                price: 20.0,
            });

        // Add both favorites
        await addFavoriteUseCase({
            clientId: client.id,
            productId: product1Id,
        });
        await addFavoriteUseCase({
            clientId: client.id,
            productId: product2Id,
        });

        // Remove only product1
        await removeFavoriteUseCase({
            clientId: client.id,
            productId: product1Id,
        });

        // Verify product1 favorite was removed
        const [product1Favorite] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client.id),
                    eq(clientFavorites.productId, product1Id)
                )
            );
        expect(product1Favorite).toBeUndefined();

        // Verify product2 favorite still exists
        const [product2Favorite] = await drizzleDatabase
            .select()
            .from(clientFavorites)
            .where(
                and(
                    eq(clientFavorites.clientId, client.id),
                    eq(clientFavorites.productId, product2Id)
                )
            );
        expect(product2Favorite).toBeDefined();
    });
});