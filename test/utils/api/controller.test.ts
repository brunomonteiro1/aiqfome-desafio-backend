import { parametersBuilder } from '@zodios/core';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

import { mockers } from '../../support/vitest/mocks/mockers';

import { environment } from '@/commons/environment';
import { controller } from '@/utils/api/controller';

const validAuthorization = `Basic ${btoa(
    `${environment.authentication.username}:${environment.authentication.password}`
)}`;

describe('controller', () => {
    const nextFunction = vi.fn() as NextFunction;
    const [mockResponse, mockResponseReset] = mockers.express.response();

    beforeEach(() => {
        mockResponseReset();
    });

    it('should handle successful requests with body response', async () => {
        const testController = controller({
            endpoint: {
                method: 'post',
                path: '/test',
                parameters: parametersBuilder()
                    .addBody(z.object({ name: z.string().optional() }))
                    .build(),
                response: z.object({ message: z.string() }),
            },
            handler: async () => ({
                body: { message: 'Hello World' },
            }),
        });

        const request = {
            query: {},
            headers: { authorization: validAuthorization },
            body: { name: 'Test' },
            params: {},
        } as Request;

        await testController.handler(
            request as Request,
            mockResponse as Response,
            nextFunction
        );

        expect(mockResponse.status).toHaveBeenCalledWith(200);
        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Hello World',
        });
    });

    it('should handle handler errors', async () => {
        const testController = controller({
            endpoint: {
                method: 'post',
                path: '/test',
                parameters: parametersBuilder()
                    .addBody(z.object({ name: z.string().optional() }))
                    .build(),
                response: z.object({ message: z.string() }),
            },
            handler: async () => {
                throw new Error('Test error');
            },
        });

        const request = {
            query: {},
            headers: { authorization: validAuthorization },
            body: { name: 'Test' },
            params: {},
        } as Request;

        await testController.handler(
            request as Request,
            mockResponse as Response,
            nextFunction
        );

        expect(mockResponse.status).toHaveBeenCalledWith(500);
        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });
    });

    it('should handle invalid authorization', async () => {
        const testController = controller({
            endpoint: {
                method: 'post',
                path: '/test',
                parameters: parametersBuilder()
                    .addBody(z.object({ name: z.string().optional() }))
                    .build(),
                response: z.object({ message: z.string() }),
            },
            handler: async () => ({
                body: { message: 'Hello World' },
            }),
        });

        const request = {
            query: {},
            headers: {},
            body: { name: 'Test' },
            params: {},
        } as Request;

        await testController.handler(
            request as Request,
            mockResponse as Response,
            nextFunction
        );

        expect(mockResponse.status).toHaveBeenCalledWith(401);
    });

    it('should ignore authentication if auth is set to NONE', async () => {
        const testController = controller({
            auth: 'NONE',
            endpoint: {
                method: 'post',
                path: '/test',
                parameters: parametersBuilder()
                    .addBody(z.object({ name: z.string().optional() }))
                    .build(),
                response: z.object({ message: z.string() }),
            },
            handler: async () => ({
                body: { message: 'Hello World' },
            }),
        });

        const request = {
            query: {},
            headers: {},
            body: { name: 'Test' },
            params: {},
        } as Request;

        await testController.handler(
            request as Request,
            mockResponse as Response,
            nextFunction
        );

        expect(mockResponse.status).toHaveBeenCalledWith(200);
    });
});
