import { toMatchSchema } from './to-match-schema';
import { toMatchZodIssues } from './to-match-zod-issues';

export const setUpMatchers = () => {
    expect.extend({
        toMatchSchema: toMatchSchema,
        toMatchZodIssues: toMatchZodIssues,
    });
};
