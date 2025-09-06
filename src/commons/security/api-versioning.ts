import type { Request, Response, NextFunction } from 'express';

import { logger } from '@/commons/logger';

interface RequestWithApiVersion extends Request {
    apiVersion?: string;
}

// API Version validation middleware
export const validateApiVersion = (req: Request, res: Response, next: NextFunction): void => {
    const acceptHeader = req.headers.accept;
    const apiVersionHeader = req.headers['api-version'] as string;
    
    // Extract version from Accept header (e.g., "application/vnd.aiqfome.v1+json")
    const acceptVersionMatch = acceptHeader?.match(/application\/vnd\.aiqfome\.v(\d+)\+json/);
    const acceptVersion = acceptVersionMatch ? `v${acceptVersionMatch[1]}` : null;
    
    // Current supported API version
    const supportedVersions = ['v1'];
    const defaultVersion = 'v1';
    
    // Determine which version to use
    let requestedVersion = apiVersionHeader || acceptVersion || defaultVersion;
    
    // Normalize version format
    if (requestedVersion && !requestedVersion.startsWith('v')) {
        requestedVersion = `v${requestedVersion}`;
    }
    
    // Check if version is supported
    if (!supportedVersions.includes(requestedVersion)) {
        logger.warn('unsupported-api-version-requested', {
            requestedVersion,
            supportedVersions,
            ip: req.ip,
            userAgent: req.headers['user-agent'],
            path: req.path
        });
        
        res.status(400).json({
            error: 'Unsupported API version',
            message: `API version '${requestedVersion}' is not supported. Supported versions: ${supportedVersions.join(', ')}`,
            supportedVersions,
            requestedVersion
        });
        return;
    }
    
    // Add version info to request for logging
    (req as RequestWithApiVersion).apiVersion = requestedVersion;
    
    next();
};

// Deprecated API version warning
export const deprecationWarning = (deprecatedVersions: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const apiVersion = (req as RequestWithApiVersion).apiVersion || 'v1';
        
        if (deprecatedVersions.includes(apiVersion)) {
            logger.info('deprecated-api-version-used', {
                version: apiVersion,
                ip: req.ip,
                userAgent: req.headers['user-agent'],
                path: req.path
            });
            
            // Add deprecation header
            res.setHeader('Warning', `299 - "API version ${apiVersion} is deprecated. Please migrate to a newer version."`);
            res.setHeader('Sunset', new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()); // 90 days from now
        }
        
        next();
    };
};

// API endpoint existence validation
export const validateEndpointExists = (req: Request, res: Response, next: NextFunction) => {
    // This middleware runs after routing, so if we get here, the endpoint exists
    next();
};

// Add API version to response headers
export const addVersionHeaders = (req: Request, res: Response, next: NextFunction) => {
    const apiVersion = (req as RequestWithApiVersion).apiVersion || 'v1';
    
    res.setHeader('API-Version', apiVersion);
    res.setHeader('X-API-Version', apiVersion);
    
    next();
};