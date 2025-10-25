"use strict";
/**
 * Error Handler Middleware
 * Handles errors and provides consistent error responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
exports.notFoundHandler = notFoundHandler;
exports.createValidationError = createValidationError;
exports.createAuthenticationError = createAuthenticationError;
exports.createAuthorizationError = createAuthorizationError;
exports.createCustomErrorHandler = createCustomErrorHandler;
exports.asyncErrorWrapper = asyncErrorWrapper;
exports.createErrorResponse = createErrorResponse;
const shared_utils_1 = require("@super-son1k/shared-utils");
/**
 * Global error handler
 */
async function errorHandler(error, request, reply) {
    const requestId = request.requestId || 'unknown';
    const timestamp = new Date().toISOString();
    // Log error
    console.error('Error occurred:', {
        requestId,
        method: request.method,
        url: request.url,
        error: error.message,
        stack: error.stack,
        statusCode: error.statusCode
    });
    // Handle different types of errors
    if (error instanceof shared_utils_1.ValidationError) {
        return reply.code(400).send({
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: error.message,
                details: error.details,
                timestamp,
                requestId
            }
        });
    }
    if (error instanceof shared_utils_1.AuthenticationError) {
        return reply.code(401).send({
            success: false,
            error: {
                code: 'AUTHENTICATION_ERROR',
                message: error.message,
                timestamp,
                requestId
            }
        });
    }
    if (error instanceof shared_utils_1.AuthorizationError) {
        return reply.code(403).send({
            success: false,
            error: {
                code: 'AUTHORIZATION_ERROR',
                message: error.message,
                timestamp,
                requestId
            }
        });
    }
    // Handle Prisma errors
    if (error.message.includes('Prisma')) {
        return handlePrismaError(error, reply, requestId, timestamp);
    }
    // Handle JWT errors
    if (error.message.includes('jwt') || error.message.includes('token')) {
        return reply.code(401).send({
            success: false,
            error: {
                code: 'TOKEN_ERROR',
                message: 'Invalid or expired token',
                timestamp,
                requestId
            }
        });
    }
    // Handle rate limit errors
    if (error.statusCode === 429) {
        return reply.code(429).send({
            success: false,
            error: {
                code: 'RATE_LIMIT_EXCEEDED',
                message: 'Too many requests, please try again later',
                timestamp,
                requestId
            }
        });
    }
    // Handle validation errors
    if (error.statusCode === 400) {
        return reply.code(400).send({
            success: false,
            error: {
                code: 'BAD_REQUEST',
                message: error.message || 'Bad request',
                timestamp,
                requestId
            }
        });
    }
    // Handle not found errors
    if (error.statusCode === 404) {
        return reply.code(404).send({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: error.message || 'Resource not found',
                timestamp,
                requestId
            }
        });
    }
    // Handle internal server errors
    const statusCode = error.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : error.message;
    return reply.code(statusCode).send({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message,
            timestamp,
            requestId
        }
    });
}
/**
 * Handle Prisma-specific errors
 */
function handlePrismaError(error, reply, requestId, timestamp) {
    if (error.message.includes('Unique constraint')) {
        return reply.code(409).send({
            success: false,
            error: {
                code: 'DUPLICATE_ENTRY',
                message: 'Resource already exists',
                timestamp,
                requestId
            }
        });
    }
    if (error.message.includes('Record to update not found')) {
        return reply.code(404).send({
            success: false,
            error: {
                code: 'RECORD_NOT_FOUND',
                message: 'Record not found',
                timestamp,
                requestId
            }
        });
    }
    if (error.message.includes('Foreign key constraint')) {
        return reply.code(400).send({
            success: false,
            error: {
                code: 'FOREIGN_KEY_CONSTRAINT',
                message: 'Invalid reference to related resource',
                timestamp,
                requestId
            }
        });
    }
    if (error.message.includes('Connection')) {
        return reply.code(503).send({
            success: false,
            error: {
                code: 'DATABASE_CONNECTION_ERROR',
                message: 'Database connection error',
                timestamp,
                requestId
            }
        });
    }
    // Generic Prisma error
    return reply.code(500).send({
        success: false,
        error: {
            code: 'DATABASE_ERROR',
            message: 'Database operation failed',
            timestamp,
            requestId
        }
    });
}
/**
 * Not found handler
 */
async function notFoundHandler(request, reply) {
    const requestId = request.requestId || 'unknown';
    const timestamp = new Date().toISOString();
    return reply.code(404).send({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Route ${request.method} ${request.url} not found`,
            timestamp,
            requestId
        }
    });
}
/**
 * Validation error handler
 */
function createValidationError(message, details) {
    return new shared_utils_1.ValidationError(message, details);
}
/**
 * Authentication error handler
 */
function createAuthenticationError(message = 'Authentication required') {
    return new shared_utils_1.AuthenticationError(message);
}
/**
 * Authorization error handler
 */
function createAuthorizationError(message = 'Insufficient permissions') {
    return new shared_utils_1.AuthorizationError(message);
}
/**
 * Custom error handler for specific routes
 */
function createCustomErrorHandler(errorCode, statusCode) {
    return (message, details) => {
        const error = new Error(message);
        error.statusCode = statusCode;
        error.code = errorCode;
        error.details = details;
        return error;
    };
}
/**
 * Async error wrapper
 */
function asyncErrorWrapper(fn) {
    return (request, reply) => {
        return Promise.resolve(fn(request, reply)).catch((error) => {
            errorHandler(error, request, reply);
        });
    };
}
/**
 * Error response helper
 */
function createErrorResponse(code, message, statusCode = 500, details) {
    return {
        success: false,
        error: {
            code,
            message,
            details,
            timestamp: new Date().toISOString()
        }
    };
}
//# sourceMappingURL=errorHandler.js.map