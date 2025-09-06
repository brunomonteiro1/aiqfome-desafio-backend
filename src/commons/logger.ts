import { klona } from 'klona/full';
import winston, { format } from 'winston';
import Sentry from 'winston-transport-sentry-node';

import { getContext } from './context';
import { environment } from './environment';

const redactObject = (obj: object) => {
    return obj;
};

function redact(obj: object) {
    const copy = klona(obj);
    redactObject(copy);

    const splat = (copy as Record<symbol, object>)[Symbol.for('splat')];
    redactObject(splat);

    return copy;
}

type LoggerFunction = (action: Lowercase<string>, data?: object) => void;

type PublicLogger = {
    info: LoggerFunction;
    debug: LoggerFunction;
    error: LoggerFunction;
    warn: LoggerFunction;
};

const transports: winston.transport[] = [new winston.transports.Console()];

if (environment.sentry.dsn) {
    transports.push(
        new Sentry({
            sentry: { dsn: environment.sentry.dsn },
            level: 'error',
        })
    );
}

export const logger = winston.createLogger({
    level: environment.logger.level,
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.colorize({ all: true }),
        // @ts-expect-error TODO: fix this
        format(redact)(),
        format.printf(
            ({ timestamp, level, requestId, caller, message, ...leftOver }) => {
                return `${timestamp} [${requestId}] [${caller}] ${level}: [${message}] ${Object.keys(leftOver).length ? JSON.stringify(leftOver) : ''}`;
            }
        )
    ),
    transports: transports,
    defaultMeta: {
        get caller() {
            const error = new Error();
            const stack = error.stack?.split('\n');
            const callerLine = stack?.find(
                (line) =>
                    line.includes('/src/') &&
                    !line.includes('/src/commons/logger.ts') &&
                    !line.includes('node_modules')
            );
            if (callerLine) {
                const match = callerLine.match(/\/src\/(.*?)\.[jt]s/);
                return match ? `src/${match[1]}.ts` : undefined;
            }
            return undefined;
        },
        get requestId() {
            return getContext()?.requestId ?? 'unknown';
        },
    },
}) as PublicLogger;
