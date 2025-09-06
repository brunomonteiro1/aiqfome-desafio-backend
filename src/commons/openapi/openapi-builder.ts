import { ZodiosEndpointDefinition } from '@zodios/core';
import { openApiBuilder } from '@zodios/openapi';

export function createOpenApiDocument(endpoints: ZodiosEndpointDefinition[]): unknown {
    const builder = openApiBuilder({
        title: 'AiqFome API',
        version: '1.0.0',
        description: 'API para gerenciamento de clientes e produtos favoritos',
    })
        .addServer({
            url: '/api/v1',
            description: 'API Server',
        })
        .addSecurityScheme('basicAuth', {
            type: 'http',
            scheme: 'basic',
            description: 'Basic Authentication',
        });

    // Add all endpoints to the API
    const api = endpoints.map(endpoint => ({
        method: endpoint.method,
        path: endpoint.path,
        description: endpoint.description,
        parameters: endpoint.parameters,
        response: endpoint.response,
    }));

    // Add protected API with basic auth requirement
    builder.addProtectedApi('basicAuth', api);

    return builder.build();
}