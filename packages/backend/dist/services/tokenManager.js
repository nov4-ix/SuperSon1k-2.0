"use strict";
/**
 * Advanced Token Management Service
 * Handles token harvesting, rotation, and optimization for Suno API
 * Enhanced version with improved performance and reliability
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenManager = void 0;
const axios_1 = __importDefault(require("axios"));
const ioredis_1 = __importDefault(require("ioredis"));
const events_1 = require("events");
const shared_utils_1 = require("@super-son1k/shared-utils");
class TokenManager extends events_1.EventEmitter {
    constructor(prisma) {
        super();
        this.prisma = prisma;
        this.tokens = new Map();
        this.rateLimiters = new Map();
        this.axiosInstances = new Map();
        this.initializeRedis();
        this.initializeHealthCheck();
        this.initializeCleanup();
        // Listen for token events
        this.on('tokenAdded', this.handleTokenAdded.bind(this));
        this.on('tokenRemoved', this.handleTokenRemoved.bind(this));
        this.on('tokenError', this.handleTokenError.bind(this));
    }
    /**
     * Initialize Redis connection for caching
     */
    async initializeRedis() {
        if (process.env.REDIS_URL) {
            this.redis = new ioredis_1.default(process.env.REDIS_URL);
            this.redis.on('error', (error) => {
                console.error('Redis connection error:', error);
            });
            this.redis.on('connect', () => {
                console.log('Redis connected successfully');
            });
        }
    }
    /**
     * Initialize health check interval
     */
    initializeHealthCheck() {
        this.healthCheckInterval = setInterval(async () => {
            await this.performHealthCheck();
        }, 60000); // Every minute
    }
    /**
     * Initialize cleanup interval
     */
    initializeCleanup() {
        this.cleanupInterval = setInterval(async () => {
            await this.cleanupExpiredTokens();
        }, 3600000); // Every hour
    }
    /**
     * Add a new token to the pool
     */
    async addToken(token, userId, email, tier = 'FREE', metadata = {}) {
        try {
            // Hash token for security
            const tokenHash = (0, shared_utils_1.hashForLogging)(token);
            // Check if token already exists
            const existingToken = await this.prisma.token.findUnique({
                where: { hash: tokenHash }
            });
            if (existingToken) {
                throw new shared_utils_1.ValidationError('Token already exists in pool');
            }
            // Validate token with Suno API
            const isValid = await this.validateTokenWithSuno(token);
            // Create token record
            const tokenRecord = await this.prisma.token.create({
                data: {
                    hash: tokenHash,
                    userId,
                    email,
                    isActive: true,
                    isValid,
                    usageCount: 0,
                    rateLimit: this.getRateLimitForTier(tier),
                    tier,
                    metadata,
                    expiresAt: tier === 'FREE' ? new Date(Date.now() + 24 * 60 * 60 * 1000) : undefined // 24h for free
                }
            });
            // Create rate limiter for this token
            this.rateLimiters.set(tokenRecord.id, new shared_utils_1.RateLimiter(this.getRateLimitForTier(tier), 60000 // 1 minute window
            ));
            // Cache token info
            this.tokens.set(tokenRecord.id, {
                id: tokenRecord.id,
                hash: tokenHash,
                userId,
                email,
                isActive: true,
                isValid,
                usageCount: 0,
                rateLimit: this.getRateLimitForTier(tier),
                tier,
                metadata,
                createdAt: tokenRecord.createdAt,
                updatedAt: tokenRecord.updatedAt
            });
            // Store original token securely (encrypted)
            if (this.redis) {
                await this.redis.setex(`token:${tokenRecord.id}:original`, 86400, // 24 hours
                this.encryptToken(token));
            }
            this.emit('tokenAdded', { tokenId: tokenRecord.id, tier, userId });
            return tokenRecord.id;
        }
        catch (error) {
            this.emit('tokenError', { error, operation: 'addToken', userId });
            throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Failed to add token');
        }
    }
    /**
     * Get a healthy token for API requests
     */
    async getHealthyToken(userId) {
        try {
            // Get tokens ordered by health score
            const tokens = await this.getTokensByHealth(userId);
            for (const tokenInfo of tokens) {
                if (!tokenInfo.isActive || !tokenInfo.isValid)
                    continue;
                // Check rate limit
                const rateLimiter = this.rateLimiters.get(tokenInfo.id);
                if (rateLimiter && !rateLimiter.isAllowed(`token:${tokenInfo.id}`)) {
                    continue;
                }
                // Get original token
                const originalToken = await this.getOriginalToken(tokenInfo.id);
                if (!originalToken)
                    continue;
                // Update usage
                await this.updateTokenUsage(tokenInfo.id);
                return {
                    token: originalToken,
                    tokenId: tokenInfo.id
                };
            }
            return null;
        }
        catch (error) {
            this.emit('tokenError', { error, operation: 'getHealthyToken', userId });
            return null;
        }
    }
    /**
     * Validate token with Suno API
     */
    async validateTokenWithSuno(token) {
        try {
            const axiosInstance = this.createAxiosInstance(token);
            const response = await axiosInstance.get('https://api.suno.ai/v1/me', {
                timeout: 10000
            });
            return response.status === 200;
        }
        catch (error) {
            console.error('Token validation failed:', error);
            return false;
        }
    }
    /**
     * Create axios instance for token
     */
    createAxiosInstance(token) {
        return axios_1.default.create({
            baseURL: 'https://api.suno.ai/v1',
            timeout: 30000,
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'User-Agent': 'Super-Son1k-2.0/2.0'
            }
        });
    }
    /**
     * Get tokens ordered by health score
     */
    async getTokensByHealth(userId) {
        const where = {
            isActive: true,
            isValid: true
        };
        if (userId) {
            where.userId = userId;
        }
        const tokens = await this.prisma.token.findMany({
            where,
            orderBy: [
                { usageCount: 'asc' }, // Prefer less used tokens
                { updatedAt: 'desc' } // Prefer recently updated
            ],
            take: 10
        });
        return tokens.map(token => ({
            id: token.id,
            hash: token.hash,
            userId: token.userId,
            email: token.email,
            isActive: token.isActive,
            isValid: token.isValid,
            usageCount: token.usageCount,
            rateLimit: token.rateLimit,
            tier: token.tier,
            metadata: token.metadata,
            createdAt: token.createdAt,
            updatedAt: token.updatedAt
        }));
    }
    /**
     * Update token usage statistics
     */
    async updateTokenUsage(tokenId, usage) {
        try {
            const tokenInfo = this.tokens.get(tokenId);
            if (!tokenInfo)
                return;
            // Update in database
            await this.prisma.token.update({
                where: { id: tokenId },
                data: {
                    usageCount: { increment: 1 },
                    lastUsed: new Date(),
                    updatedAt: new Date()
                }
            });
            // Update in memory cache
            tokenInfo.usageCount++;
            tokenInfo.lastUsed = new Date();
            tokenInfo.updatedAt = new Date();
            // Track usage analytics
            if (usage) {
                await this.trackTokenUsage(tokenId, usage);
            }
        }
        catch (error) {
            this.emit('tokenError', { error, operation: 'updateTokenUsage', tokenId });
        }
    }
    /**
     * Track token usage for analytics
     */
    async trackTokenUsage(tokenId, usage) {
        try {
            await this.prisma.tokenUsage.create({
                data: {
                    tokenId,
                    endpoint: usage.endpoint || '',
                    method: usage.method || '',
                    statusCode: usage.statusCode || 0,
                    responseTime: usage.responseTime || 0,
                    timestamp: usage.timestamp || new Date(),
                    error: usage.error
                }
            });
        }
        catch (error) {
            console.error('Failed to track token usage:', error);
        }
    }
    /**
     * Get original token (decrypted)
     */
    async getOriginalToken(tokenId) {
        try {
            // Try Redis first
            if (this.redis) {
                const cached = await this.redis.get(`token:${tokenId}:original`);
                if (cached) {
                    return this.decryptToken(cached);
                }
            }
            // Fallback to database (encrypted)
            const tokenRecord = await this.prisma.token.findUnique({
                where: { id: tokenId }
            });
            if (tokenRecord?.encryptedToken) {
                return this.decryptToken(tokenRecord.encryptedToken);
            }
            return null;
        }
        catch (error) {
            console.error('Failed to get original token:', error);
            return null;
        }
    }
    /**
     * Encrypt token for storage
     */
    encryptToken(token) {
        // Simple base64 encoding for now - implement proper encryption in production
        return Buffer.from(token).toString('base64');
    }
    /**
     * Decrypt token from storage
     */
    decryptToken(encryptedToken) {
        // Simple base64 decoding for now - implement proper decryption in production
        return Buffer.from(encryptedToken, 'base64').toString('utf-8');
    }
    /**
     * Get rate limit for tier
     */
    getRateLimitForTier(tier) {
        switch (tier) {
            case 'ENTERPRISE': return 1000;
            case 'PREMIUM': return 100;
            case 'FREE': return 10;
            default: return 10;
        }
    }
    /**
     * Perform health check on all tokens
     */
    async performHealthCheck() {
        try {
            const tokens = await this.prisma.token.findMany({
                where: { isActive: true },
                take: 5 // Check only a sample
            });
            let healthyCount = 0;
            for (const token of tokens) {
                const isHealthy = await this.validateTokenWithSuno(await this.getOriginalToken(token.id) || '');
                if (isHealthy) {
                    healthyCount++;
                }
                else {
                    // Mark as invalid
                    await this.prisma.token.update({
                        where: { id: token.id },
                        data: { isValid: false }
                    });
                    this.tokens.get(token.id).isValid = false;
                }
            }
            return healthyCount > 0;
        }
        catch (error) {
            console.error('Health check failed:', error);
            return false;
        }
    }
    /**
     * Health check method for external services
     */
    async healthCheck() {
        try {
            // Check database connection
            await this.prisma.$queryRaw `SELECT 1`;
            // Check Redis connection
            if (this.redis) {
                await this.redis.ping();
            }
            // Check if we have active tokens
            const activeTokens = await this.prisma.token.count({
                where: { isActive: true, isValid: true }
            });
            return activeTokens > 0;
        }
        catch (error) {
            console.error('Token manager health check failed:', error);
            return false;
        }
    }
    /**
     * Get token pool statistics
     */
    async getPoolStats() {
        try {
            const totalTokens = await this.prisma.token.count();
            const activeTokens = await this.prisma.token.count({
                where: { isActive: true }
            });
            const healthyTokens = await this.prisma.token.count({
                where: { isActive: true, isValid: true }
            });
            // Calculate average response time
            const recentUsage = await this.prisma.tokenUsage.findMany({
                where: {
                    timestamp: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
                    }
                },
                orderBy: { timestamp: 'desc' },
                take: 1000
            });
            const averageResponseTime = recentUsage.length > 0
                ? recentUsage.reduce((sum, usage) => sum + usage.responseTime, 0) / recentUsage.length
                : 0;
            const totalRequests = recentUsage.length;
            const successRate = totalRequests > 0
                ? (recentUsage.filter(usage => usage.statusCode >= 200 && usage.statusCode < 300).length / totalRequests) * 100
                : 100;
            return {
                totalTokens,
                activeTokens,
                healthyTokens,
                averageResponseTime,
                totalRequests,
                successRate
            };
        }
        catch (error) {
            console.error('Failed to get pool stats:', error);
            throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Failed to get token pool statistics');
        }
    }
    /**
     * Remove token from pool
     */
    async removeToken(tokenId) {
        try {
            // Update database
            await this.prisma.token.update({
                where: { id: tokenId },
                data: { isActive: false }
            });
            // Remove from cache
            this.tokens.delete(tokenId);
            this.rateLimiters.delete(tokenId);
            // Remove from Redis
            if (this.redis) {
                await this.redis.del(`token:${tokenId}:original`);
            }
            this.emit('tokenRemoved', { tokenId });
            return true;
        }
        catch (error) {
            this.emit('tokenError', { error, operation: 'removeToken', tokenId });
            return false;
        }
    }
    /**
     * Cleanup expired tokens
     */
    async cleanupExpiredTokens() {
        try {
            const expiredTokens = await this.prisma.token.findMany({
                where: {
                    expiresAt: {
                        lt: new Date()
                    },
                    isActive: true
                }
            });
            for (const token of expiredTokens) {
                await this.removeToken(token.id);
            }
            if (expiredTokens.length > 0) {
                console.log(`Cleaned up ${expiredTokens.length} expired tokens`);
            }
        }
        catch (error) {
            console.error('Token cleanup failed:', error);
        }
    }
    /**
     * Handle token added event
     */
    handleTokenAdded(data) {
        console.log(`Token added: ${data.tokenId} (Tier: ${data.tier}, User: ${data.userId || 'System'})`);
    }
    /**
     * Handle token removed event
     */
    handleTokenRemoved(data) {
        console.log(`Token removed: ${data.tokenId}`);
    }
    /**
     * Handle token error event
     */
    handleTokenError(data) {
        console.error(`Token error in ${data.operation}:`, {
            tokenId: data.tokenId,
            userId: data.userId,
            error: (0, shared_utils_1.sanitizeForLogging)(data.error)
        });
    }
    /**
     * Close token manager and cleanup resources
     */
    async close() {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
        }
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
        if (this.redis) {
            await this.redis.quit();
        }
        await this.prisma.$disconnect();
    }
}
exports.TokenManager = TokenManager;
//# sourceMappingURL=tokenManager.js.map