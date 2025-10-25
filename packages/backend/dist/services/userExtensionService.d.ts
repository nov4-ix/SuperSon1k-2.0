/**
 * User Extension Service
 * Handles browser extension integration
 */
import { PrismaClient } from '@prisma/client';
import { TokenManager } from './tokenManager';
export interface ExtensionUsage {
    userId: string;
    action: string;
    metadata: Record<string, any>;
    timestamp: Date;
}
export declare class UserExtensionService {
    private prisma;
    private tokenManager;
    constructor(prisma: PrismaClient, tokenManager: TokenManager);
    /**
     * Track extension usage
     */
    trackUsage(usage: ExtensionUsage): Promise<void>;
    /**
     * Get user extension analytics
     */
    getUserAnalytics(userId: string, period?: string): Promise<{
        period: string;
        totalUsage: any;
        actionCounts: any;
        recentUsage: any;
    }>;
    /**
     * Get extension status for user
     */
    getExtensionStatus(userId: string): Promise<{
        isActive: any;
        tokenHash: any;
        activatedAt: any;
        lastUsed: any;
    }>;
    /**
     * Activate extension for user
     */
    activateExtension(userId: string, tokenHash: string): Promise<boolean>;
    /**
     * Deactivate extension for user
     */
    deactivateExtension(userId: string): Promise<boolean>;
    /**
     * Update extension last used timestamp
     */
    updateLastUsed(userId: string): Promise<void>;
    /**
     * Get extension configuration
     */
    getExtensionConfig(): {
        version: string;
        apiUrl: string;
        features: {
            tokenCapture: boolean;
            autoActivation: boolean;
            analytics: boolean;
            notifications: boolean;
        };
        limits: {
            maxTokensPerUser: number;
            tokenExpirationDays: number;
        };
    };
    /**
     * Validate extension token
     */
    validateExtensionToken(tokenHash: string): Promise<{
        isValid: boolean;
        error: string;
        tier?: undefined;
        expiresAt?: undefined;
    } | {
        isValid: boolean;
        tier: any;
        expiresAt: any;
        error?: undefined;
    }>;
    /**
     * Get start date based on period
     */
    private getStartDate;
    /**
     * Close service and cleanup
     */
    close(): Promise<void>;
}
//# sourceMappingURL=userExtensionService.d.ts.map