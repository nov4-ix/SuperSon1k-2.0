/**
 * Advanced Token Management Service
 * Handles token harvesting, rotation, and optimization for Suno API
 * Enhanced version with improved performance and reliability
 */
import { PrismaClient } from '@prisma/client';
import { EventEmitter } from 'events';
export interface TokenInfo {
    id: string;
    hash: string;
    userId?: string;
    email?: string;
    isActive: boolean;
    isValid: boolean;
    lastUsed?: Date;
    usageCount: number;
    rateLimit: number;
    tier: 'FREE' | 'PREMIUM' | 'ENTERPRISE';
    expiresAt?: Date;
    metadata: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}
export interface TokenUsage {
    tokenId: string;
    endpoint: string;
    method: string;
    statusCode: number;
    responseTime: number;
    timestamp: Date;
    error?: string;
}
export interface TokenPoolStats {
    totalTokens: number;
    activeTokens: number;
    healthyTokens: number;
    averageResponseTime: number;
    totalRequests: number;
    successRate: number;
}
export declare class TokenManager extends EventEmitter {
    private prisma;
    private tokens;
    private rateLimiters;
    private redis?;
    private axiosInstances;
    private healthCheckInterval?;
    private cleanupInterval?;
    constructor(prisma: PrismaClient);
    /**
     * Initialize Redis connection for caching
     */
    private initializeRedis;
    /**
     * Initialize health check interval
     */
    private initializeHealthCheck;
    /**
     * Initialize cleanup interval
     */
    private initializeCleanup;
    /**
     * Add a new token to the pool
     */
    addToken(token: string, userId?: string, email?: string, tier?: 'FREE' | 'PREMIUM' | 'ENTERPRISE', metadata?: Record<string, any>): Promise<string>;
    /**
     * Get a healthy token for API requests
     */
    getHealthyToken(userId?: string): Promise<{
        token: string;
        tokenId: string;
    } | null>;
    /**
     * Validate token with Suno API
     */
    validateTokenWithSuno(token: string): Promise<boolean>;
    /**
     * Create axios instance for token
     */
    private createAxiosInstance;
    /**
     * Get tokens ordered by health score
     */
    private getTokensByHealth;
    /**
     * Update token usage statistics
     */
    updateTokenUsage(tokenId: string, usage?: Partial<TokenUsage>): Promise<void>;
    /**
     * Track token usage for analytics
     */
    private trackTokenUsage;
    /**
     * Get original token (decrypted)
     */
    private getOriginalToken;
    /**
     * Encrypt token for storage
     */
    private encryptToken;
    /**
     * Decrypt token from storage
     */
    private decryptToken;
    /**
     * Get rate limit for tier
     */
    private getRateLimitForTier;
    /**
     * Perform health check on all tokens
     */
    performHealthCheck(): Promise<boolean>;
    /**
     * Health check method for external services
     */
    healthCheck(): Promise<boolean>;
    /**
     * Get token pool statistics
     */
    getPoolStats(): Promise<TokenPoolStats>;
    /**
     * Remove token from pool
     */
    removeToken(tokenId: string): Promise<boolean>;
    /**
     * Cleanup expired tokens
     */
    private cleanupExpiredTokens;
    /**
     * Handle token added event
     */
    private handleTokenAdded;
    /**
     * Handle token removed event
     */
    private handleTokenRemoved;
    /**
     * Handle token error event
     */
    private handleTokenError;
    /**
     * Close token manager and cleanup resources
     */
    close(): Promise<void>;
}
//# sourceMappingURL=tokenManager.d.ts.map