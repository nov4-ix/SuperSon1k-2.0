/**
 * Security Middleware
 * Handles security-related middleware functions
 */
import { FastifyRequest, FastifyReply } from 'fastify';
/**
 * Security headers middleware
 */
export declare function securityHeadersMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
/**
 * Request validation middleware
 */
export declare function requestValidationMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * API key validation middleware
 */
export declare function apiKeyMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Token validation middleware
 */
export declare function tokenValidationMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * CORS middleware
 */
export declare function corsMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
/**
 * Request ID middleware
 */
export declare function requestIdMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
/**
 * User agent validation middleware
 */
export declare function userAgentMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * IP whitelist middleware
 */
export declare function ipWhitelistMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Rate limiting middleware
 */
export declare function rateLimitMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Security middleware chain
 */
export declare const securityMiddleware: (typeof securityHeadersMiddleware)[];
/**
 * API security middleware chain
 */
export declare const apiSecurityMiddleware: (typeof securityHeadersMiddleware)[];
//# sourceMappingURL=security.d.ts.map