"use strict";
/**
 * Supabase Authentication Middleware
 * Integrates Supabase auth with our backend system
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.supabaseAuthMiddleware = supabaseAuthMiddleware;
exports.optionalSupabaseAuthMiddleware = optionalSupabaseAuthMiddleware;
exports.generationLimitMiddleware = generationLimitMiddleware;
exports.supabasePremiumMiddleware = supabasePremiumMiddleware;
exports.supabaseEnterpriseMiddleware = supabaseEnterpriseMiddleware;
const supabaseAuth_1 = require("../services/supabaseAuth");
/**
 * Supabase authentication middleware
 */
async function supabaseAuthMiddleware(request, reply) {
    try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'MISSING_TOKEN',
                    message: 'Authorization token required'
                }
            });
        }
        const token = authHeader.substring(7);
        if (!token) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid authorization token'
                }
            });
        }
        // Get Supabase auth service
        const supabaseAuth = new supabaseAuth_1.SupabaseAuthService(request.server.prisma);
        // Validate token with Supabase
        const supabaseUser = await supabaseAuth.validateSupabaseToken(token);
        if (!supabaseUser) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid or expired token'
                }
            });
        }
        // Get or create user in our database
        let user = await supabaseAuth.getUserWithTier(supabaseUser.id);
        if (!user) {
            // Create user from Supabase data
            user = await supabaseAuth.createUserFromSupabase(supabaseUser);
        }
        if (!user.userTier) {
            // Create user tier if it doesn't exist
            await supabaseAuth.createUserTier(user.id, user.tier);
            user = await supabaseAuth.getUserWithTier(user.id);
        }
        // Check if user is active
        if (user.tier === 'FREE' && !user.alvaeEnabled) {
            // Check if user has active extensions
            const extension = await request.server.prisma.userExtension.findUnique({
                where: { userId: user.id }
            });
            if (!extension || !extension.isActive) {
                return reply.code(403).send({
                    success: false,
                    error: {
                        code: 'ACCOUNT_NOT_ACTIVATED',
                        message: 'Account not activated. Please use the browser extension to activate your account.'
                    }
                });
            }
        }
        // Attach user to request with enhanced information
        ;
        request.user = {
            id: user.id,
            email: user.email,
            username: user.username,
            tier: user.tier,
            isAdmin: user.isAdmin,
            alvaeEnabled: user.alvaeEnabled,
            subscriptionStatus: user.userTier?.subscriptionStatus,
            monthlyGenerations: user.userTier?.monthlyGenerations || 0,
            usedThisMonth: user.userTier?.usedThisMonth || 0,
            dailyGenerations: user.userTier?.dailyGenerations || 0,
            usedToday: user.userTier?.usedToday || 0,
            maxDuration: user.userTier?.maxDuration || 60,
            quality: user.userTier?.quality || 'standard',
            features: user.userTier?.features || []
        };
    }
    catch (error) {
        console.error('Supabase auth middleware error:', error);
        return reply.code(500).send({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Authentication failed'
            }
        });
    }
}
/**
 * Optional Supabase authentication middleware
 */
async function optionalSupabaseAuthMiddleware(request, reply) {
    try {
        const authHeader = request.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            if (token) {
                const supabaseAuth = new supabaseAuth_1.SupabaseAuthService(request.server.prisma);
                const supabaseUser = await supabaseAuth.validateSupabaseToken(token);
                if (supabaseUser) {
                    let user = await supabaseAuth.getUserWithTier(supabaseUser.id);
                    if (!user) {
                        user = await supabaseAuth.createUserFromSupabase(supabaseUser);
                    }
                    if (user && user.userTier) {
                        ;
                        request.user = {
                            id: user.id,
                            email: user.email,
                            username: user.username,
                            tier: user.tier,
                            isAdmin: user.isAdmin,
                            alvaeEnabled: user.alvaeEnabled,
                            subscriptionStatus: user.userTier.subscriptionStatus,
                            monthlyGenerations: user.userTier.monthlyGenerations,
                            usedThisMonth: user.userTier.usedThisMonth,
                            dailyGenerations: user.userTier.dailyGenerations,
                            usedToday: user.userTier.usedToday,
                            maxDuration: user.userTier.maxDuration,
                            quality: user.userTier.quality,
                            features: user.userTier.features
                        };
                    }
                }
            }
        }
    }
    catch (error) {
        // Ignore auth errors for optional middleware
        console.debug('Optional Supabase auth failed:', error);
    }
}
/**
 * Check generation limits middleware
 */
async function generationLimitMiddleware(request, reply) {
    try {
        const user = request.user;
        if (!user) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required'
                }
            });
        }
        const supabaseAuth = new supabaseAuth_1.SupabaseAuthService(request.server.prisma);
        const limitCheck = await supabaseAuth.checkGenerationLimit(user.id);
        if (!limitCheck.allowed) {
            return reply.code(403).send({
                success: false,
                error: {
                    code: 'QUOTA_EXCEEDED',
                    message: limitCheck.reason,
                    details: limitCheck.limits
                }
            });
        }
        // Add limit info to request
        ;
        request.limitInfo = limitCheck.limits;
    }
    catch (error) {
        console.error('Generation limit check failed:', error);
        return reply.code(500).send({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Limit check failed'
            }
        });
    }
}
/**
 * Premium tier middleware for Supabase
 */
async function supabasePremiumMiddleware(request, reply) {
    try {
        await supabaseAuthMiddleware(request, reply);
        const user = request.user;
        if (!user) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required'
                }
            });
        }
        const premiumTiers = ['PRO', 'PREMIUM', 'ENTERPRISE'];
        if (!premiumTiers.includes(user.tier)) {
            return reply.code(403).send({
                success: false,
                error: {
                    code: 'INSUFFICIENT_TIER',
                    message: 'Premium subscription required'
                }
            });
        }
    }
    catch (error) {
        console.error('Supabase premium middleware error:', error);
        return reply.code(500).send({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Premium authentication failed'
            }
        });
    }
}
/**
 * Enterprise tier middleware for Supabase
 */
async function supabaseEnterpriseMiddleware(request, reply) {
    try {
        await supabaseAuthMiddleware(request, reply);
        const user = request.user;
        if (!user) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Authentication required'
                }
            });
        }
        if (user.tier !== 'ENTERPRISE') {
            return reply.code(403).send({
                success: false,
                error: {
                    code: 'INSUFFICIENT_TIER',
                    message: 'Enterprise subscription required'
                }
            });
        }
    }
    catch (error) {
        console.error('Supabase enterprise middleware error:', error);
        return reply.code(500).send({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Enterprise authentication failed'
            }
        });
    }
}
//# sourceMappingURL=supabaseAuth.js.map