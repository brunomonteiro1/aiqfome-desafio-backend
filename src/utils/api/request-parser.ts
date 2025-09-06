import camelcaseKeys from 'camelcase-keys';
import { z } from 'zod';

import type { ZodiosEndpointDefinition } from '@zodios/core';
import type {
    BodySchemaForEndpoint,
    ZodiosHeaderParamsForEndpoint,
    ZodiosPathParamsForEndpoint,
    ZodiosQueryParamsForEndpoint,
} from '@zodios/core/lib/zodios.types';
import type { Request } from 'express';

export class RequestParser {
    constructor(
        private readonly endpoint: ZodiosEndpointDefinition,
        private readonly request: Request,
        private readonly ignoreDeserialization: boolean = false
    ) {}

    async parse() {
        type Body = BodySchemaForEndpoint<typeof this.endpoint>;
        type Query = ZodiosQueryParamsForEndpoint<typeof this.endpoint>;
        type Header = ZodiosHeaderParamsForEndpoint<typeof this.endpoint>;
        type Path = ZodiosPathParamsForEndpoint<typeof this.endpoint>;

        const parsed = await z
            .object({
                body: this.getBodyValidator(),
                query: this.getValidator('Query'),
                header: this.getValidator('Header'),
                path: this.getValidator('Path'),
            })
            .safeParseAsync({
                body: this.ignoreDeserialization
                    ? this.request.body
                    : camelcaseKeys(this.request.body, { deep: true }),
                query: camelcaseKeys(this.request.query, { deep: true }),
                header: this.request.headers,
                path: camelcaseKeys(this.request.params, { deep: true }),
            });

        if (!parsed.success) {
            throw parsed.error;
        }

        return parsed.data as {
            body: Body;
            query: Query;
            header: Header;
            path: Path;
        };
    }

    private getBodyValidator() {
        return (
            this.endpoint.parameters?.find((p) => p.type === 'Body')?.schema ??
            z.object({})
        );
    }

    private getValidator(type: 'Path' | 'Query' | 'Header') {
        const validator = this.endpoint.parameters
            ?.filter((p) => p.type === type)
            .reduce((acc, curr) => ({ ...acc, [curr.name]: curr.schema }), {});
        return z.object(validator ?? {});
    }
}
