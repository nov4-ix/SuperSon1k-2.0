"use strict";
/**
 * Authentication Middleware
 * Validates JWT tokens and manages user sessions
 * Enhanced version with improved security and tier management
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
exports.optionalAuthMiddleware = optionalAuthMiddleware;
exports.adminMiddleware = adminMiddleware;
exports.premiumMiddleware = premiumMiddleware;
exports.enterpriseMiddleware = enterpriseMiddleware;
exports.quotaMiddleware = quotaMiddleware;
exports.generateJWT = generateJWT;
exports.verifyJWT = verifyJWT;
exports.refreshJWT = refreshJWT;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const shared_utils_1 = require("@super-son1k/shared-utils");
/**
 * Authentication middleware
 */
async function authMiddleware(request, reply) {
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
        // Verify JWT token
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, {
            algorithms: [shared_utils_1.SECURITY.JWT_ALGORITHM]
        });
        if (!decoded.userId) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid token payload'
                }
            });
        }
        // Get user from database
        const user = await request.server.prisma.user.findUnique({
            where: { id: decoded.userId },
            include: {
                userTier: true
            }
        });
        if (!user) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'USER_NOT_FOUND',
                    message: 'User not found'
                }
            });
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
        request.user = {
            id: user.id,
            email: user.email,
            username: user.username,
            tier: user.tier,
            isAdmin: user.isAdmin,
            alvaeEnabled: user.alvaeEnabled,
            subscriptionStatus: user.userTier?.subscriptionStatus,
            credits: user.userTier?.monthlyGenerations || 0,
            monthlyGenerations: user.userTier?.monthlyGenerations || 0,
            usedGenerations: user.userTier?.usedThisMonth || 0
        };
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'INVALID_TOKEN',
                    message: 'Invalid or expired token'
                }
            });
        }
        if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            return reply.code(401).send({
                success: false,
                error: {
                    code: 'TOKEN_EXPIRED',
                    message: 'Token has expired'
                }
            });
        }
        console.error('Auth middleware error:', error);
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
 * Optional authentication middleware (doesn't fail if no token)
 */
async function optionalAuthMiddleware(request, reply) {
    try {
        const authHeader = request.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            if (token) {
                // Verify JWT token
                const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, {
                    algorithms: [shared_utils_1.SECURITY.JWT_ALGORITHM]
                });
                if (decoded.userId) {
                    // Get user from database
                    const user = await request.server.prisma.user.findUnique({
                        where: { id: decoded.userId },
                        include: {
                            userTier: true
                        }
                    });
                    if (user) {
                        // Attach user to request
                        request.user = {
                            id: user.id,
                            email: user.email,
                            username: user.username,
                            tier: user.tier,
                            isAdmin: user.isAdmin,
                            alvaeEnabled: user.alvaeEnabled,
                            subscriptionStatus: user.userTier?.subscriptionStatus,
                            credits: user.userTier?.monthlyGenerations || 0,
                            monthlyGenerations: user.userTier?.monthlyGenerations || 0,
                            usedGenerations: user.userTier?.usedThisMonth || 0
                        };
                    }
                }
            }
        }
    }
    catch (error) {
        // Ignore auth errors for optional middleware
        console.debug('Optional auth failed:', error);
    }
}
/**
 * Admin-only middleware
 */
async function adminMiddleware(request, reply) {
    try {
        // First run auth middleware
        await authMiddleware(request, reply);
        const user = request.user;
        if (!user || !user.isAdmin) {
            return reply.code(403).send({
                success: false,
                error: {
                    code: 'INSUFFICIENT_PERMISSIONS',
                    message: 'Admin access required'
                }
            });
        }
    }
    catch (error) {
        throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Admin authentication failed');
    }
}
/**
 * Premium tier middleware
 */
async function premiumMiddleware(request, reply) {
    try {
        // First run auth middleware
        await authMiddleware(request, reply);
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
        const premiumTiers = ['PREMIUM', 'ENTERPRISE'];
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
        throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Premium authentication failed');
    }
}
/**
 * Enterprise tier middleware
 */
async function enterpriseMiddleware(request, reply) {
    try {
        // First run auth middleware
        await authMiddleware(request, reply);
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
        throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Enterprise authentication failed');
    }
}
/**
 * Check user quota middleware
 */
async function quotaMiddleware(request, reply) {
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
        // Check if user has remaining generations
        const remainingGenerations = user.monthlyGenerations - user.usedGenerations;
        if (remainingGenerations <= 0) {
            return reply.code(403).send({
                success: false,
                error: {
                    code: 'QUOTA_EXCEEDED',
                    message: 'Monthly generation quota exceeded',
                    details: {
                        tier: user.tier,
                        monthlyGenerations: user.monthlyGenerations,
                        usedGenerations: user.usedGenerations,
                        remainingGenerations: 0
                    }
                }
            });
        }
        // Add quota info to request
        request.quotaInfo = {
            remainingGenerations,
            monthlyGenerations: user.monthlyGenerations,
            usedGenerations: user.usedGenerations
        };
    }
    catch (error) {
        throw shared_utils_1.ErrorFactory.fromUnknown(error, 'Quota check failed');
    }
}
/**
 * Generate JWT token
 */
function generateJWT(userId, expiresIn = '7d') {
    return jsonwebtoken_1.default.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn,
        algorithm: shared_utils_1.SECURITY.JWT_ALGORITHM
    });
}
/**
 * Verify JWT token
 */
function verifyJWT(token) {
    return jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, {
        algorithms: [shared_utils_1.SECURITY.JWT_ALGORITHM]
    });
}
/**
 * Refresh JWT token
 */
function refreshJWT(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET, {
            algorithms: [shared_utils_1.SECURITY.JWT_ALGORITHM]
        });
        if (decoded.userId) {
            return generateJWT(decoded.userId);
        }
        return null;
    }
    catch (error) {
        return null;
    }
}
//# sourceMappingURL=auth.js.map