// eslint-disable-next-line import/order
import { SentryInstrumentation } from './commons/infra/sentry-instrumentation';

const sentryInstrumentation = new SentryInstrumentation();

import path from 'path';

import express from 'express';

import { environment } from '@/commons/environment';
import { logger } from '@/commons/logger';
import { setupSwagger } from '@/commons/openapi/swagger-setup';
import {
    validateApiVersion,
    deprecationWarning,
    addVersionHeaders,
} from '@/commons/security/api-versioning';
import {
    corsConfig,
    helmetConfig,
    generalRateLimit,
    apiRateLimit,
} from '@/commons/security/security-config';
import {
    sanitizeRequest,
    requestSizeLimit,
    securityLogger,
} from '@/commons/security/security-middleware';
import { clientControllers } from '@/controllers/client';
import { favoriteControllers } from '@/controllers/favorite';
import { infraControllers } from '@/controllers/infra';

const app = express();

// Trust proxy for rate limiting and IP detection
app.set('trust proxy', 1);

// Security middleware (order matters!)
app.use(helmetConfig);
app.use(corsConfig);
app.use(securityLogger);
app.use(sanitizeRequest);
app.use(requestSizeLimit);

// Rate limiting
app.use('/api/v1', generalRateLimit);
app.use('/api/v1/clients', apiRateLimit);
app.use('/api/v1/clients/:clientId/favorites', apiRateLimit);

// Body parsing (after security middleware)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API versioning and headers
app.use('/api/v1', validateApiVersion);
app.use('/api/v1', deprecationWarning([])); // No deprecated versions yet
app.use('/api/v1', addVersionHeaders);

const controllers = [
    ...clientControllers,
    ...favoriteControllers,
    ...infraControllers,
];

controllers.forEach((controller) => {
    app[controller.endpoint.method](
        path.join('/api/v1', controller.endpoint.path),
        controller.handler
    );
});

// Setup Swagger documentation
setupSwagger(app);

sentryInstrumentation.setupErrorHandler(app);

app.listen(environment.server.port, () => {
    logger.info('server-started', { port: environment.server.port });
});
