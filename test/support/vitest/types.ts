export type ExtendedContext = {
    mocks: {
        logger: {
            error: typeof vi.fn;
            info: typeof vi.fn;
            debug: typeof vi.fn;
            warn: typeof vi.fn;
        };
    };
};
