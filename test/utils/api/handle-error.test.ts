import { AxiosError, AxiosResponse } from 'axios';
import { Response } from 'express';
import { ZodError } from 'zod';

import { mockers } from '../../support/vitest/mocks/mockers';

import { GatewayError } from '@/commons/errors/gateway-error';
import { InternalError } from '@/commons/errors/internal-error';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { handleError } from '@/utils/api/handle-error';

describe('handleError', () => {
    const [mockResponse, mockResponseReset] = mockers.express.response();

    beforeEach(() => {
        mockResponseReset();
    });

    it('should handle ZodError with proper field name conversion', () => {
        const zodError = new ZodError([
            {
                code: 'invalid_type',
                expected: 'string',
                received: 'undefined',
                path: ['userEmail'],
                message: 'Required',
            },
        ]);

        handleError(zodError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(400);
        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Validation error',
            details: [
                {
                    field: 'user_email',
                    message: 'Required',
                    code: 'invalid_type',
                },
            ],
        });
    });

    it('should handle NotFoundError', () => {
        const notFoundError = new NotFoundError('client', '123');

        handleError(notFoundError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(404);
        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'client not found with id 123',
        });
    });

    it('should handle GatewayError', () => {
        const gatewayError = new GatewayError('External service error', 502);

        handleError(gatewayError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(502);
        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Gateway error: External service error',
        });
    });

    it('should log gateway error for status code 401, 403 and greater 500 family', ({
        mocks,
    }) => {
        const errors = [401, 403, 502];

        for (const error of errors) {
            const gatewayError = new GatewayError(
                'External service error',
                error
            );

            handleError(gatewayError, mockResponse as Response);

            expect(mocks.logger.error).toHaveBeenCalledWith('gateway-error', {
                statusCode: error,
                message: 'External service error',
            });
        }
    });

    it('should handle unhandled errors with 500 status', ({ mocks }) => {
        const unknownError = new Error('Unknown error');

        handleError(unknownError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);

        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });

        expect(mocks.logger.error).toHaveBeenCalledWith(
            'unhandled-error',
            unknownError
        );
    });

    it('should handle AxiosError', ({ mocks }) => {
        const axiosResponse = {
            status: 503,
            data: { message: 'Service unavailable' },
        } as AxiosResponse;

        const axiosError = new AxiosError(
            'Network Error',
            'NETWORK_ERROR',
            undefined,
            null,
            axiosResponse
        );

        handleError(axiosError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);

        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });

        expect(mocks.logger.error).toHaveBeenCalledWith(
            'error-on-calling-api',
            { status: axiosResponse.status, response: axiosResponse.data }
        );
    });

    it('should handle InternalError', ({ mocks }) => {
        const internalError = new InternalError(
            'Internal error occurred',
            new Error('Cause')
        );

        handleError(internalError, mockResponse as Response);

        expect(mockResponse.status).toHaveBeenCalledWith(500);

        expect(mockResponse.json).toHaveBeenCalledWith({
            message: 'Internal server error',
        });

        expect(mocks.logger.error).toHaveBeenCalledWith('internal-error', {
            cause: internalError.cause,
            stack: internalError.stack,
        });
    });
});
