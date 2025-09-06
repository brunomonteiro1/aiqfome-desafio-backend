import { Assertion } from 'vitest';
import { ZodIssue, ZodSchema } from 'zod';

import { Matcher } from './types';

type Options<T> = {
    result?: (assertion: Assertion<T>) => void;
    issues?: (assertion: Assertion<ZodIssue[]>) => void;
};

export type ToMatchSchema = <T>(
    schema: ZodSchema<T>,
    options?: Options<T>
) => Matcher;

export const toMatchSchema = <T>(
    received: unknown,
    schema: ZodSchema<T>,
    options?: Options<T>
): Matcher => {
    const result = schema.safeParse(received);

    if (result.success) {
        options?.result?.(expect(result.data));
        return {
            pass: true,
            message: () => `Expected value NOT to match schema, but it does.`,
        };
    }

    options?.issues?.(expect(result.error.issues));

    return {
        pass: false,
        message: () =>
            `Expected value to match schema, but it does not. ${JSON.stringify(result.error, null, 2)}`,
    };
};
