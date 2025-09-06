import path from 'path';

import axios, {
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    InternalAxiosRequestConfig,
} from 'axios';

import { logger } from './logger';

type CreateAppAxiosInstanceOptions = {
    name: Lowercase<string>;
    config: AxiosRequestConfig;
    logger?: { level: 'info' | 'debug' };
};

const formatRequestLog = (request: InternalAxiosRequestConfig) => ({
    url: path.join(request.baseURL ?? '', request.url ?? ''),
    body: request.data,
    params: request.params,
});

const formatResponseLog = (response: AxiosResponse) => ({
    url: path.join(response.config.baseURL ?? '', response.config.url ?? ''),
    body: response.data,
    status: response.status,
});

/**
 * Creates an Axios instance with request/response logging to be used in the application
 * @param {CreateAppAxiosInstanceOptions} options Configuration options
 * @param {string} options.name Name identifier for logging
 * @param {AxiosRequestConfig} options.config Axios configuration
 * @param {Object} [options.logger] Logger options
 * @param {'info'|'debug'} [options.logger.level='debug'] Log level for request/response logging
 * @returns {AxiosInstance} Configured Axios instance
 */
export const createAppAxiosInstance = (
    options: CreateAppAxiosInstanceOptions
): AxiosInstance => {
    const instance = axios.create(options.config);

    const debugLevel = options.logger?.level ?? 'debug';

    instance.interceptors.request.use((request) => {
        const log = formatRequestLog(request);
        logger[debugLevel](`${options.name}-request` as Lowercase<string>, log);
        return request;
    });

    instance.interceptors.response.use((response) => {
        const log = formatResponseLog(response);
        logger[debugLevel](
            `${options.name}-response` as Lowercase<string>,
            log
        );
        return response;
    });

    return instance;
};
