import { AxiosError } from 'axios';
import { Response } from 'express';
import * as pg from 'pg';
import { ZodError } from 'zod';

import { UnauthenticatedError } from './unauthenticated-error';

import { GatewayError } from '@/commons/errors/gateway-error';
import { InternalError } from '@/commons/errors/internal-error';
import { NotFoundError } from '@/commons/errors/not-found-error';
import { ValidationError } from '@/commons/errors/validation-error';
import { logger } from '@/commons/logger';
import { uniqueConstraintErrorMapping } from '@/commons/unique-constraint-error-mapping';

const camelToSnakeCase = (str: string): string => {
    return str
        .replace(/([A-Z])/g, '_$1')
        .toLowerCase()
        .replace(/^_/, '');
};

const logUnhandledError = (error: Error) => {
    if (error instanceof AxiosError) {
        const { response, status } = error;
        logger.error('error-on-calling-api', {
            status,
            response: response?.data,
        });
        return;
    }
    if (error instanceof InternalError) {
        logger.error('internal-error', {
            cause: error.cause,
            stack: error.stack,
        });
        return;
    }
    logger.error('unhandled-error', error);
};

export const handleError = (error: Error, res: Response) => {
    if (error instanceof ZodError) {
        return res.status(400).json({
            message: 'Validation error',
            details: error.errors.map((err) => {
                return {
                    field: camelToSnakeCase(err.path.join('.')),
                    message: err.message,
                    code: err.code,
                };
            }),
        });
    }
    if (error instanceof NotFoundError) {
        return res.status(404).json({ message: error.message });
    }
    if (error instanceof GatewayError) {
        if ([401, 403].includes(error.statusCode) || error.statusCode >= 500) {
            logger.error('gateway-error', {
                statusCode: error.statusCode,
                message: error.message,
            });
        }
        return res.status(error.statusCode).json({
            message: `Gateway error: ${error.message}`,
        });
    }
    if (error.constructor.name === 'DatabaseError') {
        const databaseConstraint = (error as pg.DatabaseError).constraint as
            | keyof typeof uniqueConstraintErrorMapping
            | undefined;
        const constraint =
            databaseConstraint &&
            uniqueConstraintErrorMapping[databaseConstraint];
        if (constraint) {
            return res.status(400).json({ message: constraint.message });
        }
    }
    if (error instanceof ValidationError) {
        return res.status(400).json({ message: error.message });
    }

    if (error instanceof UnauthenticatedError) {
        return res.status(401).json({ message: 'Unauthenticated' });
    }

    logUnhandledError(error);
    return res.status(500).json({ message: 'Internal server error' });
};
