import { parametersBuilder, type ZodiosEndpointDefinition } from '@zodios/core';
import { describe, expect, it } from 'vitest';
import { z, ZodError } from 'zod';

import type { Request } from 'express';

import { RequestParser } from '@/utils/api/request-parser';

const mockRequest = (partial: Partial<Request>) => partial as Request;

describe('RequestParser', () => {
    it('should parse a request with all parameter types', async () => {
        const endpoint: ZodiosEndpointDefinition = {
            method: 'post',
            path: '/test/:id',
            parameters: [
                {
                    name: 'id',
                    type: 'Path',
                    schema: z.string(),
                },
                {
                    name: 'filter',
                    type: 'Query',
                    schema: z.string(),
                },
                {
                    name: 'x-api-key',
                    type: 'Header',
                    schema: z.string(),
                },
                {
                    name: 'body',
                    type: 'Body',
                    schema: z.object({
                        userName: z.string(),
                        userAge: z.number(),
                    }),
                },
            ],
            response: z.object({}),
        };

        const request = mockRequest({
            params: { id: '123' },
            query: { filter: 'active' },
            headers: { 'x-api-key': 'test-key' },
            body: { user_name: 'John', user_age: 25 },
        });

        const parser = new RequestParser(endpoint, request);
        const result = await parser.parse();

        expect(result).toEqual({
            path: { id: '123' },
            query: { filter: 'active' },
            header: { 'x-api-key': 'test-key' },
            body: { userName: 'John', userAge: 25 },
        });
    });

    it('should handle empty parameters', async () => {
        const endpoint: ZodiosEndpointDefinition = {
            method: 'get',
            path: '/test',
            parameters: parametersBuilder().build(),
            response: z.object({}),
        };

        const request = mockRequest({
            params: {},
            query: {},
            headers: {},
            body: {},
        });

        const parser = new RequestParser(endpoint, request);
        const result = await parser.parse();

        expect(result).toEqual({
            path: {},
            query: {},
            header: {},
            body: {},
        });
    });

    it('should throw error on invalid data', async () => {
        const endpoint: ZodiosEndpointDefinition = {
            method: 'post',
            path: '/test',
            parameters: parametersBuilder()
                .addBody(z.object({ userAge: z.number() }))
                .addPath('userId', z.string().uuid())
                .addHeader('x-api-key', z.string())
                .addQueries(z.object({ userType: z.enum(['admin']) }).shape)
                .build(),
            response: z.object({}),
        };

        const request = mockRequest({
            params: { userId: 'invalid' },
            query: { user_type: 'invalid' },
            headers: {},
            body: { user_age: 'invalid' },
        });

        const error: ZodError = await new RequestParser(endpoint, request)
            .parse()
            .catch((error) => error);

        expect(error.issues).toMatchZodIssues([
            {
                code: 'invalid_type',
                message: 'Expected number, received string',
                path: ['body', 'userAge'],
            },
            {
                code: 'invalid_enum_value',
                message:
                    "Invalid enum value. Expected 'admin', received 'invalid'",
                path: ['query', 'userType'],
            },
            {
                code: 'invalid_string',
                message: 'Invalid uuid',
                path: ['path', 'userId'],
            },
            {
                code: 'invalid_type',
                path: ['header', 'x-api-key'],
                message: 'Required',
            },
        ]);
    });

    it('should transform snake_case to camelCase', async () => {
        const endpoint: ZodiosEndpointDefinition = {
            method: 'post',
            path: '/test',
            parameters: parametersBuilder()
                .addBody(
                    z.object({ firstName: z.string(), lastName: z.string() })
                )
                .addPath('userId', z.string())
                .addQueries(z.object({ userType: z.string().optional() }).shape)
                .build(),
            response: z.object({}),
        };

        const request = mockRequest({
            params: { user_id: '123' },
            query: { user_type: 'admin' },
            headers: {},
            body: { first_name: 'John', last_name: 'Doe' },
        });

        const parser = new RequestParser(endpoint, request);
        const result = await parser.parse();

        expect(result).toEqual({
            path: { userId: '123' },
            query: { userType: 'admin' },
            header: {},
            body: { firstName: 'John', lastName: 'Doe' },
        });
    });
});
