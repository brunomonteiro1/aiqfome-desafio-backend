import { Request } from 'express';

import { UnauthenticatedError } from './unauthenticated-error';

import { environment } from '@/commons/environment';

export const handleAuthentication = (req: Request) => {
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        throw new UnauthenticatedError();
    }

    try {
        const [username, password] = Buffer.from(token, 'base64')
            .toString('utf-8')
            .split(':');

        if (
            username !== environment.authentication.username ||
            password !== environment.authentication.password
        ) {
            throw new UnauthenticatedError();
        }
    } catch (error) {
        throw new UnauthenticatedError();
    }
};
