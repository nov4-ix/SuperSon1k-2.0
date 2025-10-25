/**
 * Rate Limiting Middleware
 * Handles rate limiting for API endpoints
 */
import { FastifyRequest, FastifyReply } from 'fastify';
export interface RateLimitOptions {
    max: number;
    windowMs: number;
    keyGenerator?: (request: FastifyRequest) => string;
    skipSuccessfulRequests?: boolean;
    skipFailedRequests?: boolean;
}
export declare class RateLimitMiddleware {
    private rateLimiters;
    constructor();
    /**
     * Create rate limiter middleware
     */
    createRateLimiter(options: RateLimitOptions): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    /**
     * Default key generator
     */
    private defaultKeyGenerator;
    /**
     * User-based rate limiter
     */
    userRateLimit(max: number, windowMs?: number): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    /**
     * IP-based rate limiter
     */
    ipRateLimit(max: number, windowMs?: number): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    /**
     * Endpoint-based rate limiter
     */
    endpointRateLimit(max: number, windowMs?: number): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    /**
     * Tier-based rate limiter
     */
    tierRateLimit(tierLimits: Record<string, number>, windowMs?: number): (request: FastifyRequest, reply: FastifyReply) => Promise<never>;
    /**
     * Cleanup expired rate limiters
     */
    cleanup(): void;
}
export declare const rateLimitMiddleware: RateLimitMiddleware;
export declare const userRateLimit: any;
export declare const ipRateLimit: any;
export declare const endpointRateLimit: any;
export declare const tierRateLimit: any;
//# sourceMappingURL=rateLimit.d.ts.map