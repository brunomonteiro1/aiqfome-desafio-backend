import swaggerUi from 'swagger-ui-express';

import { createOpenApiDocument } from './openapi-builder';

import type { Express } from 'express';

import { clientControllers } from '@/controllers/client';
import { favoriteControllers } from '@/controllers/favorite';
import { infraControllers } from '@/controllers/infra';

export function setupSwagger(app: Express): unknown {
    // Collect all controllers
    const allControllers = [
        ...clientControllers,
        ...favoriteControllers,
        ...infraControllers,
    ];

    // Extract endpoint definitions from controllers
    const endpoints = allControllers.map(controller => controller.endpoint);

    // Generate OpenAPI document
    const openApiDocument = createOpenApiDocument(endpoints);

    // Serve OpenAPI JSON
    app.get('/api/docs/swagger.json', (_, res) => {
        res.json(openApiDocument);
    });

    // Serve Swagger UI
    app.use('/api/docs', swaggerUi.serve);
    app.use('/api/docs', swaggerUi.setup(openApiDocument as Record<string, unknown>, {
        swaggerOptions: {
            url: '/api/docs/swagger.json',
        },
        customSiteTitle: 'AiqFome API Documentation',
        customfavIcon: '/favicon.ico',
        customCss: '.swagger-ui .topbar { display: none }',
    }));

    return openApiDocument;
}