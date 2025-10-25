/**
 * Analytics Service
 * Handles analytics and monitoring
 */
import { PrismaClient } from '@prisma/client';
export interface AnalyticsEvent {
    userId: string;
    event: string;
    properties: Record<string, any>;
    timestamp: Date;
}
export interface GenerationAnalytics {
    userId: string;
    generationId: string;
    prompt: string;
    style: string;
    duration: number;
    quality: string;
    timestamp: Date;
}
export interface RequestAnalytics {
    userId?: string;
    endpoint: string;
    method: string;
    statusCode: number;
    duration: number;
    timestamp: Date;
}
export declare class AnalyticsService {
    private prisma;
    constructor(prisma: PrismaClient);
    /**
     * Track a custom event
     */
    trackEvent(event: AnalyticsEvent): Promise<void>;
    /**
     * Track generation analytics
     */
    trackGeneration(generation: GenerationAnalytics): Promise<void>;
    /**
     * Track request analytics
     */
    trackRequest(request: RequestAnalytics): Promise<void>;
    /**
     * Get user analytics
     */
    getUserAnalytics(userId: string, period?: string): Promise<{
        period: string;
        events: {
            total: any;
            counts: any;
            recent: any;
        };
        generations: {
            total: any;
            byStyle: any;
            byQuality: any;
            averageDuration: number;
        };
        requests: {
            total: any;
            byEndpoint: any;
            byStatusCode: any;
            averageDuration: number;
        };
        recentActivity: any[];
    }>;
    /**
     * Get generation analytics
     */
    getGenerationAnalytics(userId: string, period?: string): Promise<{
        period: string;
        total: any;
        byStyle: any;
        byQuality: any;
        averageDuration: number;
        recent: any;
    }>;
    /**
     * Get token analytics
     */
    getTokenAnalytics(userId: string, period?: string): Promise<{
        period: string;
        totalRequests: any;
        successfulRequests: any;
        averageResponseTime: number;
        byTier: any;
        recent: any;
    }>;
    /**
     * Get system analytics (admin only)
     */
    getSystemAnalytics(period?: string): Promise<{
        period: string;
        users: {
            total: any;
            new: any;
        };
        generations: {
            total: any;
        };
        requests: {
            total: any;
        };
        events: {
            total: any;
        };
    }>;
    /**
     * Get user statistics (admin only)
     */
    getUserStatistics(period?: string): Promise<{
        period: string;
        total: any;
        active: any;
        new: any;
        byTier: any;
    }>;
    /**
     * Get generation statistics (admin only)
     */
    getGenerationStatistics(period?: string): Promise<{
        period: string;
        total: any;
        byStyle: any;
        byQuality: any;
        averageDuration: number;
    }>;
    /**
     * Get token pool statistics (admin only)
     */
    getTokenPoolStatistics(): Promise<{
        total: any;
        active: any;
        healthy: any;
        byTier: any;
    }>;
    /**
     * Get performance metrics (admin only)
     */
    getPerformanceMetrics(period?: string): Promise<{
        period: string;
        totalRequests: any;
        averageResponseTime: number;
        successRate: number;
        requestsPerHour: number;
    }>;
    /**
     * Get realtime metrics (admin only)
     */
    getRealtimeMetrics(): Promise<{
        activeUsers: any;
        recentGenerations: any;
        recentRequests: any;
        timestamp: Date;
    }>;
    /**
     * Get active user count
     */
    getActiveUserCount(): Promise<number>;
    /**
     * Health check for analytics service
     */
    healthCheck(): Promise<boolean>;
    /**
     * Get start date based on period
     */
    private getStartDate;
    /**
     * Get period in hours
     */
    private getPeriodHours;
    /**
     * Close service and cleanup
     */
    close(): Promise<void>;
}
//# sourceMappingURL=analyticsService.d.ts.map