import * as Sentry from '@sentry/node';
import express from 'express';

import { environment } from '../environment';
import { logger } from '../logger';

const isSentryEnabled = !!environment.sentry.dsn;

//needs to be initialized here.
if (isSentryEnabled) {
    Sentry.init({
        dsn: environment.sentry.dsn,
        environment: environment.env,
        tracesSampleRate: environment.sentry.tracesSampleRate ?? 0.01,
        integrations: [],
    });
} else {
    logger.warn('sentry-not-initialized');
}

export class SentryInstrumentation {
    setupErrorHandler(app: express.Application) {
        if (!isSentryEnabled) return;
        Sentry.setupExpressErrorHandler(app);
    }
}
