/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-empty-object-type */
import 'vitest';

import type { ToMatchSchema } from './test/support/vitest/matchers/to-match-schema';
import type { ToMatchZodIssues } from './test/support/vitest/matchers/to-match-zod-issues';
import type { ExtendedContext } from './test/support/vitest/types';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface CustomMatchers<R = unknown> {
    toMatchSchema: ToMatchSchema;
    toMatchZodIssues: ToMatchZodIssues;
}

declare module 'vitest' {
    export interface TestContext extends ExtendedContext, vitest.TestContext {}
    export interface Assertion<T = any> extends CustomMatchers<T> {}
    export interface AsymmetricMatchersContaining extends CustomMatchers {}
}
