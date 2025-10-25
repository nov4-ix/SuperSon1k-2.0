/**
 * Error Handler Middleware
 * Handles errors and provides consistent error responses
 */
import { FastifyRequest, FastifyReply, FastifyError } from 'fastify';
import { ValidationError, AuthenticationError, AuthorizationError } from '@super-son1k/shared-utils';
export interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: any;
        timestamp: string;
        requestId?: string;
    };
}
/**
 * Global error handler
 */
export declare function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Not found handler
 */
export declare function notFoundHandler(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Validation error handler
 */
export declare function createValidationError(message: string, details?: any): ValidationError;
/**
 * Authentication error handler
 */
export declare function createAuthenticationError(message?: string): AuthenticationError;
/**
 * Authorization error handler
 */
export declare function createAuthorizationError(message?: string): AuthorizationError;
/**
 * Custom error handler for specific routes
 */
export declare function createCustomErrorHandler(errorCode: string, statusCode: number): (message: string, details?: any) => FastifyError;
/**
 * Async error wrapper
 */
export declare function asyncErrorWrapper(fn: Function): (request: FastifyRequest, reply: FastifyReply) => Promise<any>;
/**
 * Error response helper
 */
export declare function createErrorResponse(code: string, message: string, statusCode?: number, details?: any): ErrorResponse;
//# sourceMappingURL=errorHandler.d.ts.map