import { ZodIssue } from 'zod';

import { Matcher } from './types';

type Expectation = Partial<ZodIssue>;

type Options = {
    strict?: boolean;
};

export type ToMatchZodIssues = (
    expectations: Expectation | Expectation[],
    options?: Options
) => Matcher;

const someMatch = (actual: ZodIssue, expected: Expectation): boolean => {
    try {
        expect(actual).toMatchObject(expected);
        return true;
    } catch {
        return false;
    }
};

export const toMatchZodIssues = (
    issues: ZodIssue[],
    expectations: Expectation | Expectation[],
    options?: Options
): Matcher => {
    const { strict = true } = options ?? {};
    const expectedArray = Array.isArray(expectations)
        ? expectations
        : [expectations];

    if (strict && issues.length !== expectedArray.length) {
        return {
            pass: false,
            message: () =>
                `Expected ${expectedArray.length} issues but got ${issues.length}.\n` +
                `Set strict to false to ignore the number of issues divergence.\n` +
                `Actual issues: ${JSON.stringify(issues, null, 2)}`,
        };
    }

    for (const expected of expectedArray) {
        const matchingIssue = issues.find((actual) =>
            someMatch(actual, expected)
        );

        if (!matchingIssue) {
            return {
                pass: false,
                message: () =>
                    `Could not find matching issue for expectation:\n` +
                    `${JSON.stringify(expected, null, 2)}\n` +
                    `Actual issues: ${JSON.stringify(issues, null, 2)}`,
            };
        }
    }

    return {
        pass: true,
        message: () => `Expected value NOT to match schema, but it does.`,
    };
};
