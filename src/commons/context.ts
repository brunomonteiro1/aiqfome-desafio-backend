import async_hooks from 'async_hooks';

type Context = {
    requestId?: string;
};

const contextAsyncLocalStorage = new async_hooks.AsyncLocalStorage<Context>();

export const runWithContext = <T>(context: Context, callback: () => T) => {
    return contextAsyncLocalStorage.run(context, async () => await callback());
};

export const getContext = () => {
    return contextAsyncLocalStorage.getStore();
};
