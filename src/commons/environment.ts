import { z } from 'zod';

const schema = z.object({
    PORT: z.coerce.number(),
    ENV: z.enum(['local', 'test', 'staging', 'production']),
    LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']),
    DATABASE_URL: z.string(),
    BASIC_AUTH_USERNAME: z.string(),
    BASIC_AUTH_PASSWORD: z.string(),
    SENTRY_DSN: z.string().optional(),
    SENTRY_TRACES_SAMPLE_RATE: z.coerce.number().optional(),
    FAKE_STORE_BASE_URL: z.string().optional(),
    CORS_ALLOWED_ORIGINS: z.string().optional(),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000), // 15 minutes
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
    API_RATE_LIMIT_MAX: z.coerce.number().default(60),
    SECURITY_IP_WHITELIST: z.string().optional(),
    NGROK_TOKEN: z.string().optional(),
    NGROK_DOMAIN: z.string().optional(),
});

export const parsedEnvironment = schema.safeParse(process.env);

if (!parsedEnvironment.success) {
    throw new Error(
        `❌ Invalid environment variables: ${JSON.stringify(parsedEnvironment.error.errors)}`
    );
}

export const environment = {
    env: parsedEnvironment.data.ENV,
    server: {
        port: parsedEnvironment.data.PORT,
    },
    logger: {
        level: parsedEnvironment.data.LOG_LEVEL,
    },
    gateways: {
        fakeStore: {
            baseUrl: parsedEnvironment.data.FAKE_STORE_BASE_URL,
        },
    },

    database: {
        url: parsedEnvironment.data.DATABASE_URL,
    },

    authentication: {
        username: parsedEnvironment.data.BASIC_AUTH_USERNAME,
        password: parsedEnvironment.data.BASIC_AUTH_PASSWORD,
    },
    sentry: {
        dsn: parsedEnvironment.data.SENTRY_DSN,
        tracesSampleRate: parsedEnvironment.data.SENTRY_TRACES_SAMPLE_RATE,
    },
    security: {
        cors: {
            allowedOrigins: parsedEnvironment.data.CORS_ALLOWED_ORIGINS?.split(',') || [],
        },
        rateLimit: {
            windowMs: parsedEnvironment.data.RATE_LIMIT_WINDOW_MS,
            maxRequests: parsedEnvironment.data.RATE_LIMIT_MAX_REQUESTS,
            apiMaxRequests: parsedEnvironment.data.API_RATE_LIMIT_MAX,
        },
        ipWhitelist: parsedEnvironment.data.SECURITY_IP_WHITELIST?.split(',') || [],
    },
    ngrok: {
        token: parsedEnvironment.data.NGROK_TOKEN,
        domain: parsedEnvironment.data.NGROK_DOMAIN,
    },
};
