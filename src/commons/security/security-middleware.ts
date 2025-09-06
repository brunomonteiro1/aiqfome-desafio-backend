import { body, validationResult } from 'express-validator';

import type { Request, Response, NextFunction } from 'express';

import { logger } from '@/commons/logger';

// Request sanitization middleware
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction) => {
    // Remove potentially dangerous characters from query parameters
    for (const key in req.query) {
        if (typeof req.query[key] === 'string') {
            req.query[key] = (req.query[key] as string)
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
                .replace(/javascript:/gi, '') // Remove javascript: protocol
                .replace(/on\w+\s*=/gi, '') // Remove event handlers
                .trim();
        }
    }

    // Sanitize request body for string values
    if (req.body && typeof req.body === 'object') {
        sanitizeObject(req.body);
    }

    next();
};

// Recursive function to sanitize object properties
function sanitizeObject(obj: Record<string, unknown>): void {
    for (const key in obj) {
        if (typeof obj[key] === 'string') {
            obj[key] = obj[key]
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
                .replace(/javascript:/gi, '') // Remove javascript: protocol
                .replace(/on\w+\s*=/gi, '') // Remove event handlers
                .trim();
        } else if (obj[key] && typeof obj[key] === 'object') {
            sanitizeObject(obj[key] as Record<string, unknown>);
        }
    }
}

// Request size limiter
export const requestSizeLimit = (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (contentLength > maxSize) {
        logger.warn('request-size-limit-exceeded', { 
            contentLength, 
            maxSize, 
            ip: req.ip,
            userAgent: req.headers['user-agent']
        });
        
        res.status(413).json({
            error: 'Payload too large',
            message: 'Request size exceeds maximum allowed limit'
        });
        return;
    }

    next();
};

// IP whitelist middleware (for admin endpoints if needed)
export const ipWhitelist = (allowedIPs: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
        
        if (!allowedIPs.includes(clientIP) && !allowedIPs.includes('0.0.0.0')) {
            logger.warn('ip-not-in-whitelist', { 
                clientIP, 
                allowedIPs,
                path: req.path,
                method: req.method
            });
            
            res.status(403).json({
                error: 'Access denied',
                message: 'Your IP address is not authorized to access this resource'
            });
            return;
        }

        next();
    };
};

// Request logging for security monitoring
export const securityLogger = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Log suspicious patterns
    const suspiciousPatterns = [
        /\.\.\//g, // Directory traversal
        /union.*select/gi, // SQL injection
        /<script/gi, // XSS attempts
        /javascript:/gi, // JavaScript injection
        /eval\s*\(/gi, // Code injection
    ];

    const requestData = JSON.stringify({
        query: req.query,
        body: req.body,
        params: req.params
    });

    const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(requestData));

    if (isSuspicious) {
        logger.warn('suspicious-request-detected', {
            ip: req.ip,
            userAgent: req.headers['user-agent'],
            method: req.method,
            path: req.path,
            query: req.query,
            body: req.body,
            headers: {
                'content-type': req.headers['content-type'],
                'authorization': req.headers['authorization'] ? '[REDACTED]' : undefined
            }
        });
    }

    // Log response time and status
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        
        // Log slow requests
        if (duration > 5000) { // 5 seconds
            logger.warn('slow-request-detected', {
                method: req.method,
                path: req.path,
                duration: `${duration}ms`,
                statusCode: res.statusCode,
                ip: req.ip
            });
        }

        // Log error responses
        if (res.statusCode >= 400) {
            logger.info('http-error-response', {
                method: req.method,
                path: req.path,
                statusCode: res.statusCode,
                duration: `${duration}ms`,
                ip: req.ip,
                userAgent: req.headers['user-agent']
            });
        }
    });

    next();
};

// Validation error handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        logger.info('validation-errors', {
            errors: errors.array(),
            path: req.path,
            method: req.method,
            ip: req.ip
        });

        res.status(400).json({
            error: 'Validation failed',
            details: errors.array()
        });
        return;
    }
    
    next();
};

// Common validation rules
export const commonValidations = {
    email: body('email')
        .isEmail()
        .normalizeEmail()
        .isLength({ max: 254 })
        .withMessage('Invalid email format'),
    
    name: body('name')
        .isString()
        .trim()
        .isLength({ min: 1, max: 100 })
        .matches(/^[a-zA-ZÀ-ÿ\s'-]+$/)
        .withMessage('Name must contain only letters, spaces, hyphens, and apostrophes'),
    
    uuid: (field: string) => body(field)
        .isUUID(4)
        .withMessage(`${field} must be a valid UUID`),
    
    productId: body('productId')
        .isString()
        .trim()
        .isLength({ min: 1, max: 50 })
        .matches(/^[a-zA-Z0-9\-_]+$/)
        .withMessage('Product ID must be alphanumeric with hyphens or underscores only')
};