/**
 * Authentication Middleware
 * Validates JWT tokens and manages user sessions
 * Enhanced version with improved security and tier management
 */
import { FastifyRequest, FastifyReply } from 'fastify';
export interface AuthenticatedUser {
    id: string;
    email: string;
    username: string;
    tier: string;
    isAdmin: boolean;
    alvaeEnabled: boolean;
    subscriptionStatus?: string;
    credits?: number;
    monthlyGenerations?: number;
    usedGenerations?: number;
}
export interface AuthenticatedRequest extends FastifyRequest {
    user: AuthenticatedUser;
}
/**
 * Authentication middleware
 */
export declare function authMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Optional authentication middleware (doesn't fail if no token)
 */
export declare function optionalAuthMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
/**
 * Admin-only middleware
 */
export declare function adminMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Premium tier middleware
 */
export declare function premiumMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Enterprise tier middleware
 */
export declare function enterpriseMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Check user quota middleware
 */
export declare function quotaMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Generate JWT token
 */
export declare function generateJWT(userId: string, expiresIn?: string): string;
/**
 * Verify JWT token
 */
export declare function verifyJWT(token: string): any;
/**
 * Refresh JWT token
 */
export declare function refreshJWT(token: string): string | null;
//# sourceMappingURL=auth.d.ts.map