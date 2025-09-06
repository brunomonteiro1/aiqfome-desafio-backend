import { z } from 'zod';

import { PageSchema } from './schemas';

import type { StatusCode } from './status-code.js';
import type { ZodiosEndpointDefinition } from '@zodios/core';
import type {
    ZodiosBodyForEndpoint,
    ZodiosHeaderParamsForEndpoint,
    ZodiosPathParamsForEndpoint,
    ZodiosQueryParamsForEndpoint,
    ZodiosResponseForEndpoint,
} from '@zodios/core/lib/zodios.types';
import type { NextFunction, Request, Response } from 'express';

export type Page<T> = z.infer<ReturnType<typeof PageSchema<z.ZodType<T>>>>;

export type ErrorResponse = { status: number; body?: { message: string } };

export interface ControllerParams<Endpoint extends ZodiosEndpointDefinition> {
    req: Request;
    res: Response;
    next: NextFunction;
    body: ZodiosBodyForEndpoint<Endpoint>;
    header: ZodiosHeaderParamsForEndpoint<Endpoint>;
    query: ZodiosQueryParamsForEndpoint<Endpoint>;
    path: ZodiosPathParamsForEndpoint<Endpoint>;
}

export type ControllerHandlerResponse<
    Endpoint extends ZodiosEndpointDefinition,
> = Promise<
    ZodiosResponseForEndpoint<Endpoint> extends undefined
        ? { status: StatusCode }
        : {
              status?: StatusCode;
              body: ZodiosResponseForEndpoint<Endpoint>;
          }
>;

export interface Controller<Endpoint extends ZodiosEndpointDefinition> {
    endpoint: Endpoint;
    auth?: 'AUTHENTICATED' | 'NONE';
    ignoreDeserialization?: boolean;
    handler: (
        params: ControllerParams<Endpoint>
    ) => ControllerHandlerResponse<Endpoint> | Promise<void>;
}
