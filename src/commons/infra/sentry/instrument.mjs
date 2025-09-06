import * as Sentry from '@sentry/node';

const { SENTRY_DSN, SENTRY_TRACES_SAMPLE_RATE, ENV } = process.env;

const init = () => {
    if (!SENTRY_DSN) return;

    Sentry.init({
        dsn: SENTRY_DSN,
        environment: ENV,
        tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE ?? 0.01,
    });
};

init();
