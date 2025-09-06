import { readFileSync } from 'fs';

import nock from 'nock';

import { executeDatabaseMigrations } from '../drizzle/execute-database-migrations';
import { truncateDatabaseTables } from '../drizzle/truncate-database-tables';

// Carrega as variáveis de ambiente do arquivo .env.local
const envContent = readFileSync('.env.local', 'utf8');
const envLines = envContent.split('\n');
for (const line of envLines) {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        if (value && !process.env[key]) {
            process.env[key] = value;
        }
    }
}

import { setUpMatchers } from './matchers/set-up-matchers';
import { loggerMock } from './mocks/logger';
import { nockNoMatchLogger } from './nock-no-match-logger.js';
import { ExtendedContext } from './types';

setUpMatchers();

beforeAll(async () => {
    await executeDatabaseMigrations();
});

beforeEach<ExtendedContext>(async (context) => {
    nock.disableNetConnect();

    nock.emitter.on('no match', nockNoMatchLogger);

    context.mocks = {
        logger: loggerMock,
    };
});

afterEach<ExtendedContext>(async () => {
    await truncateDatabaseTables();
    vi.resetAllMocks();
    nock.cleanAll();
});
