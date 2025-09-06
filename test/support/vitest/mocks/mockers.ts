import { Response } from 'express';

export const mockers = {
    express: {
        response: () => {
            const mock: Partial<Response> = {};
            const reset = () => {
                mock.status = vi.fn().mockReturnThis();
                mock.json = vi.fn().mockReturnThis();
            };
            return [mock, reset] as const;
        },
    },
};
