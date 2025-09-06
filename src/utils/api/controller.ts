import { type ZodiosEndpointDefinition } from '@zodios/core';
import snakecaseKeys from 'snakecase-keys';
import { v4 as uuidv4 } from 'uuid';

import { handleAuthentication } from './handle-authentication';
import { handleError } from './handle-error';
import { RequestParser } from './request-parser';
import { StatusCode } from './status-code';

import type { Controller } from './types';
import type { NextFunction, Response, Request } from 'express';

import { runWithContext } from '@/commons/context';
import { logger } from '@/commons/logger';

export const controller = <Endpoint extends ZodiosEndpointDefinition>(
    controller: Controller<Endpoint>
) => {
    return {
        endpoint: controller.endpoint,
        handler: async (
            request: Request,
            response: Response,
            next: NextFunction
        ): Promise<void> => {
            const requestId = uuidv4();
            await runWithContext({ requestId }, async () => {
                const startTime = Date.now();
                const endpoint = `${controller.endpoint.method.toUpperCase()} ${controller.endpoint.path}`;
                
                try {
                    // Log incoming request
                    logger.info('controller-request-start', {
                        endpoint,
                        method: request.method,
                        path: request.path,
                        query: Object.keys(request.query).length > 0 ? request.query : undefined,
                        headers: {
                            'content-type': request.headers['content-type'],
                            'user-agent': request.headers['user-agent'],
                            'origin': request.headers['origin'],
                        },
                        ip: request.ip,
                        bodySize: request.headers['content-length'] ? parseInt(request.headers['content-length']) : undefined
                    });

                    if (controller.auth !== 'NONE') {
                        handleAuthentication(request);
                    }

                    const parsedRequest = await new RequestParser(
                        controller.endpoint,
                        request,
                        controller.ignoreDeserialization ?? false
                    ).parse();

                    const result = await controller.handler({
                        req: request,
                        res: response,
                        next,
                        ...parsedRequest,
                    });

                    const status = result?.status ?? StatusCode.OK;
                    const duration = Date.now() - startTime;

                    let responseBody;
                    if (result && 'body' in result && result.body) {
                        responseBody = snakecaseKeys(
                            result.body as Record<string, unknown>,
                            {
                                deep: true,
                            }
                        );
                        response.status(status).json(responseBody);
                    } else {
                        response.status(status).end();
                    }

                    // Log successful response
                    logger.info('controller-request-success', {
                        endpoint,
                        method: request.method,
                        path: request.path,
                        statusCode: status,
                        duration: `${duration}ms`,
                        responseSize: responseBody ? JSON.stringify(responseBody).length : 0
                    });

                } catch (error) {
                    const duration = Date.now() - startTime;
                    
                    // Log error response
                    logger.error('controller-request-error', {
                        endpoint,
                        method: request.method,
                        path: request.path,
                        duration: `${duration}ms`,
                        error: error instanceof Error ? {
                            name: error.name,
                            message: error.message,
                            stack: error.stack
                        } : error
                    });
                    
                    handleError(error, response);
                }
            });
        },
    };
};
