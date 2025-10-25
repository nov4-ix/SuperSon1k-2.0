/**
 * Token Pool Service
 * Manages the token pool for optimal performance
 */
import { PrismaClient } from '@prisma/client';
import { TokenManager } from './tokenManager';
export declare class TokenPoolService {
    private prisma;
    private tokenManager;
    private poolSize;
    private healthyTokens;
    private rotationInterval?;
    private healthCheckInterval?;
    constructor(prisma: PrismaClient, tokenManager: TokenManager);
    /**
     * Initialize the token pool
     */
    initialize(): Promise<void>;
    /**
     * Get current pool size
     */
    getPoolSize(): Promise<number>;
    /**
     * Get healthy token count
     */
    getHealthyTokenCount(): Promise<number>;
    /**
     * Update pool statistics
     */
    private updatePoolStats;
    /**
     * Start token rotation interval
     */
    private startRotationInterval;
    /**
     * Start health check interval
     */
    private startHealthCheckInterval;
    /**
     * Perform token rotation
     */
    private performTokenRotation;
    /**
     * Perform health check on token pool
     */
    private performHealthCheck;
    /**
     * Get pool statistics
     */
    getPoolStatistics(): Promise<{
        poolSize: number;
        healthyTokens: number;
        healthPercentage: number;
        totalTokens: number;
        activeTokens: number;
        averageResponseTime: number;
        totalRequests: number;
        successRate: number;
    }>;
    /**
     * Add tokens to pool
     */
    addTokensToPool(tokens: string[], userId?: string, email?: string, tier?: 'FREE' | 'PREMIUM' | 'ENTERPRISE'): Promise<{
        added: number;
        failed: number;
        tokenIds: string[];
    }>;
    /**
     * Remove tokens from pool
     */
    removeTokensFromPool(tokenIds: string[]): Promise<{
        removed: number;
        failed: number;
    }>;
    /**
     * Cleanup expired tokens
     */
    cleanupExpiredTokens(): Promise<number>;
    /**
     * Get pool health status
     */
    getPoolHealth(): Promise<{
        isHealthy: boolean;
        healthPercentage: number;
        poolSize: number;
        healthyTokens: number;
        issues: string[];
    }>;
    /**
     * Close service and cleanup
     */
    close(): Promise<void>;
}
//# sourceMappingURL=tokenPoolService.d.ts.map