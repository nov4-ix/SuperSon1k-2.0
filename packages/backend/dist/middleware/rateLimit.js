"use strict";
/**
 * Rate Limiting Middleware
 * Handles rate limiting for API endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.tierRateLimit = exports.endpointRateLimit = exports.ipRateLimit = exports.userRateLimit = exports.rateLimitMiddleware = exports.RateLimitMiddleware = void 0;
const shared_utils_1 = require("@super-son1k/shared-utils");
class RateLimitMiddleware {
    constructor() {
        this.rateLimiters = new Map();
    }
    /**
     * Create rate limiter middleware
     */
    createRateLimiter(options) {
        return async (request, reply) => {
            try {
                const key = options.keyGenerator ? options.keyGenerator(request) : this.defaultKeyGenerator(request);
                // Get or create rate limiter for this key
                let rateLimiter = this.rateLimiters.get(key);
                if (!rateLimiter) {
                    rateLimiter = new shared_utils_1.RateLimiter(options.max, options.windowMs);
                    this.rateLimiters.set(key, rateLimiter);
                }
                // Check if request is allowed
                if (!rateLimiter.isAllowed(key)) {
                    const resetTime = rateLimiter.getResetTime(key);
                    reply.header('X-RateLimit-Limit', options.max.toString());
                    reply.header('X-RateLimit-Remaining', '0');
                    reply.header('X-RateLimit-Reset', resetTime.toString());
                    reply.header('Retry-After', Math.ceil((resetTime - Date.now()) / 1000).toString());
                    return reply.code(429).send({
                        success: false,
                        error: {
                            code: 'RATE_LIMIT_EXCEEDED',
                            message: 'Too many requests, please try again later',
                            retryAfter: Math.ceil((resetTime - Date.now()) / 1000)
                        }
                    });
                }
                // Add rate limit headers
                const remaining = rateLimiter.getRemaining(key);
                const resetTime = rateLimiter.getResetTime(key);
                reply.header('X-RateLimit-Limit', options.max.toString());
                reply.header('X-RateLimit-Remaining', remaining.toString());
                reply.header('X-RateLimit-Reset', resetTime.toString());
            }
            catch (error) {
                console.error('Rate limit middleware error:', error);
                // Don't block request on rate limit error
            }
        };
    }
    /**
     * Default key generator
     */
    defaultKeyGenerator(request) {
        const user = request.user;
        if (user) {
            return `user:${user.id}`;
        }
        return `ip:${request.ip}`;
    }
    /**
     * User-based rate limiter
     */
    userRateLimit(max, windowMs = 60000) {
        return this.createRateLimiter({
            max,
            windowMs,
            keyGenerator: (request) => {
                const user = request.user;
                return user ? `user:${user.id}` : `ip:${request.ip}`;
            }
        });
    }
    /**
     * IP-based rate limiter
     */
    ipRateLimit(max, windowMs = 60000) {
        return this.createRateLimiter({
            max,
            windowMs,
            keyGenerator: (request) => `ip:${request.ip}`
        });
    }
    /**
     * Endpoint-based rate limiter
     */
    endpointRateLimit(max, windowMs = 60000) {
        return this.createRateLimiter({
            max,
            windowMs,
            keyGenerator: (request) => `endpoint:${request.method}:${request.url}`
        });
    }
    /**
     * Tier-based rate limiter
     */
    tierRateLimit(tierLimits, windowMs = 60000) {
        return this.createRateLimiter({
            max: 100, // Default max
            windowMs,
            keyGenerator: (request) => {
                const user = request.user;
                const tier = user?.tier || 'FREE';
                const max = tierLimits[tier] || tierLimits['FREE'] || 10;
                // Update the rate limiter max for this key
                const key = `tier:${tier}:${user?.id || request.ip}`;
                let rateLimiter = this.rateLimiters.get(key);
                if (!rateLimiter) {
                    rateLimiter = new shared_utils_1.RateLimiter(max, windowMs);
                    this.rateLimiters.set(key, rateLimiter);
                }
                return key;
            }
        });
    }
    /**
     * Cleanup expired rate limiters
     */
    cleanup() {
        const now = Date.now();
        for (const [key, rateLimiter] of this.rateLimiters.entries()) {
            if (rateLimiter.isExpired(key)) {
                this.rateLimiters.delete(key);
            }
        }
    }
}
exports.RateLimitMiddleware = RateLimitMiddleware;
// Export singleton instance
exports.rateLimitMiddleware = new RateLimitMiddleware();
// Export individual rate limiters
exports.userRateLimit = exports.rateLimitMiddleware.userRateLimit.bind(exports.rateLimitMiddleware);
exports.ipRateLimit = exports.rateLimitMiddleware.ipRateLimit.bind(exports.rateLimitMiddleware);
exports.endpointRateLimit = exports.rateLimitMiddleware.endpointRateLimit.bind(exports.rateLimitMiddleware);
exports.tierRateLimit = exports.rateLimitMiddleware.tierRateLimit.bind(exports.rateLimitMiddleware);
//# sourceMappingURL=rateLimit.js.map