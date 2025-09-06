import { Assertion } from 'vitest';
import { ZodIssue } from 'zod';

export const toMatchObject = (object: object) => (assertion: Assertion) =>
    assertion.toMatchObject(object);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const toEqual = (value: any) => (assertion: Assertion) =>
    assertion.toEqual(value);

export const toMatchZodIssues =
    (
        issues: Partial<ZodIssue>[] | Partial<ZodIssue>,
        options?: { strict: boolean }
    ) =>
    (assertion: Assertion<ZodIssue[]>) =>
        assertion.toMatchZodIssues(issues, options);
