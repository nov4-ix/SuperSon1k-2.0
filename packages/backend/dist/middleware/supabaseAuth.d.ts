/**
 * Supabase Authentication Middleware
 * Integrates Supabase auth with our backend system
 */
import { FastifyRequest, FastifyReply } from 'fastify';
export interface SupabaseAuthenticatedUser {
    id: string;
    email: string;
    username: string;
    tier: string;
    isAdmin: boolean;
    alvaeEnabled: boolean;
    subscriptionStatus?: string;
    monthlyGenerations: number;
    usedThisMonth: number;
    dailyGenerations: number;
    usedToday: number;
    maxDuration: number;
    quality: string;
    features: string[];
}
export interface SupabaseAuthenticatedRequest extends FastifyRequest {
    user: SupabaseAuthenticatedUser;
}
/**
 * Supabase authentication middleware
 */
export declare function supabaseAuthMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Optional Supabase authentication middleware
 */
export declare function optionalSupabaseAuthMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<void>;
/**
 * Check generation limits middleware
 */
export declare function generationLimitMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Premium tier middleware for Supabase
 */
export declare function supabasePremiumMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
/**
 * Enterprise tier middleware for Supabase
 */
export declare function supabaseEnterpriseMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<never>;
//# sourceMappingURL=supabaseAuth.d.ts.map