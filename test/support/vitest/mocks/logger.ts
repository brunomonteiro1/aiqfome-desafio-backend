const logger = {
    error: vi.fn(),
    info: vi.fn(),
    debug: vi.fn(),
    warn: vi.fn(),
};

vi.mock('@/commons/logger', async () => ({ logger }));

export const loggerMock = logger;
