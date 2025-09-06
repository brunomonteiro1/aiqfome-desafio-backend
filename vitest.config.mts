import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        setupFiles: ['./test/support/vitest/setup.ts'],
        globalSetup: './test/support/vitest/global-setup.ts',
        coverage: {
            reporter: ['text', 'json', 'html'],
        },
        env: {
            PORT: '3001',
            ENV: 'test',
            LOG_LEVEL: 'error',
            DATABASE_URL:
                'postgresql://postgres:postgres@localhost:5432/postgres',
            BASIC_AUTH_USERNAME: 'aiqfome',
            BASIC_AUTH_PASSWORD: 'aiqfome',
            FAKE_STORE_BASE_URL: 'https://fakestoreapi.com',
            CORS_ALLOWED_ORIGINS: 'http://localhost:3000',
            RATE_LIMIT_WINDOW_MS: '900000',
            RATE_LIMIT_MAX_REQUESTS: '100',
            API_RATE_LIMIT_MAX: '60',
        },
    },
    plugins: [tsconfigPaths({ loose: false })],
});
