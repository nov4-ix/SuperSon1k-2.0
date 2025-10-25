"use strict";
/**
 * Super-Son1k-2.0 Backend Server
 * Advanced API with Suno integration, token management, and real-time features
 * Hybrid architecture combining the best of son1kvers3 and ALFASSV
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fastify_1 = __importDefault(require("fastify"));
const websocket_1 = __importDefault(require("@fastify/websocket"));
const socket_io_1 = __importDefault(require("socket.io"));
const cors_1 = __importDefault(require("@fastify/cors"));
const rate_limit_1 = __importDefault(require("@fastify/rate-limit"));
const helmet_1 = __importDefault(require("@fastify/helmet"));
const client_1 = require("@prisma/client");
// Import routes and services
const auth_1 = require("./routes/auth");
const stripe_1 = require("./routes/stripe");
const generation_1 = require("./routes/generation");
const collaboration_1 = require("./routes/collaboration");
const user_1 = require("./routes/user");
const nft_1 = require("./routes/nft");
const analytics_1 = require("./routes/analytics");
const tokens_1 = require("./routes/tokens");
const extension_1 = require("./routes/extension");
// Import middleware
const auth_2 = require("./middleware/auth");
const errorHandler_1 = require("./middleware/errorHandler");
// import { tokenValidationMiddleware } from './middleware/tokenValidation';
// Import services
const tokenManager_1 = require("./services/tokenManager");
const sunoService_1 = require("./services/sunoService");
const collaborationService_1 = require("./services/collaborationService");
const analyticsService_1 = require("./services/analyticsService");
const userExtensionService_1 = require("./services/userExtensionService");
const tokenPoolService_1 = require("./services/tokenPoolService");
// Import WebSocket handlers
const websocketService_1 = require("./services/websocketService");
// Import utilities
const shared_utils_1 = require("@super-son1k/shared-utils");
const fastify = (0, fastify_1.default)({
    logger: {
        level: process.env.LOG_LEVEL || 'info',
        transport: process.env.NODE_ENV === shared_utils_1.ENVIRONMENTS.DEVELOPMENT ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname'
            }
        } : undefined
    },
    trustProxy: true,
    bodyLimit: 10485760 // 10MB
});
// Initialize Prisma with connection pooling
const prisma = new client_1.PrismaClient({
    log: process.env.NODE_ENV === shared_utils_1.ENVIRONMENTS.DEVELOPMENT ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
        db: {
            url: process.env.DATABASE_URL
        }
    }
});
// Initialize services with all integrations
const tokenManager = new tokenManager_1.TokenManager(prisma);
const sunoService = new sunoService_1.SunoService(tokenManager);
const collaborationService = new collaborationService_1.CollaborationService(prisma, tokenManager);
const analyticsService = new analyticsService_1.AnalyticsService(prisma);
const userExtensionService = new userExtensionService_1.UserExtensionService(prisma, tokenManager);
const tokenPoolService = new tokenPoolService_1.TokenPoolService(prisma, tokenManager);
// Add services to FastifyInstance
fastify.decorate('prisma', prisma);
fastify.decorate('analyticsService', analyticsService);
fastify.decorate('tokenManager', tokenManager);
fastify.decorate('collaborationService', collaborationService);
fastify.decorate('userExtensionService', userExtensionService);
fastify.decorate('tokenPoolService', tokenPoolService);
fastify.decorate('sunoService', sunoService);
// Setup Socket.IO for real-time features
const io = new socket_io_1.default.Server(fastify.server, {
    cors: {
        origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
        methods: ['GET', 'POST'],
        credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
});
// Register plugins
async function registerPlugins() {
    // WebSocket support
    await fastify.register(websocket_1.default);
    // CORS with comprehensive configuration
    await fastify.register(cors_1.default, {
        origin: (origin, cb) => {
            const allowedOrigins = process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'];
            if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
                cb(null, true);
            }
            else {
                cb(new Error('Not allowed'), false);
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        allowedHeaders: [
            'Content-Type',
            'Authorization',
            'X-Request-ID',
            'X-API-Key',
            'X-Token-Hash',
            'User-Agent'
        ],
        exposedHeaders: ['X-Request-ID', 'X-Rate-Limit-Remaining'],
        maxAge: 86400
    });
    // Advanced security headers
    await fastify.register(helmet_1.default, {
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
                scriptSrc: ["'self'", 'https://cdn.socket.io'],
                imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
                connectSrc: ["'self'", 'wss:', 'ws:', 'https:'],
                fontSrc: ["'self'", 'https://fonts.gstatic.com'],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'", 'blob:', 'data:'],
                frameSrc: ["'none'"],
                upgradeInsecureRequests: [],
            },
        },
        crossOriginEmbedderPolicy: false,
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        }
    });
    // Advanced rate limiting with user-based limits
    await fastify.register(rate_limit_1.default, {
        max: (req) => {
            // Dynamic rate limiting based on user tier
            if (req.user?.tier === 'ENTERPRISE')
                return 1000;
            if (req.user?.tier === 'PREMIUM')
                return 100;
            return 10;
        },
        timeWindow: '1 minute',
        cache: 10000,
        allowList: ['127.0.0.1', '::1'],
        keyGenerator: (req) => {
            // Use user ID if authenticated, otherwise IP
            return req.user?.id || req.ip || 'anonymous';
        }
    });
}
// Global error handler
fastify.setErrorHandler(errorHandler_1.errorHandler);
// Request ID middleware
fastify.addHook('onRequest', async (request, reply) => {
    request.headers['x-request-id'] = request.headers['x-request-id'] || crypto.randomUUID();
    reply.header('X-Request-ID', request.headers['x-request-id']);
    request.startTime = Date.now();
});
// Request logging middleware
fastify.addHook('onResponse', async (request, reply) => {
    const duration = Date.now() - request.startTime;
    fastify.log.info({
        reqId: request.headers['x-request-id'],
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        duration,
        userAgent: request.headers['user-agent'],
        ip: request.ip,
        userId: request.user?.id
    });
    // Track analytics
    if (duration > 1000) {
        analyticsService.trackRequest({
            userId: request.user?.id,
            endpoint: request.url,
            method: request.method,
            statusCode: reply.statusCode,
            duration,
            timestamp: new Date()
        });
    }
});
// Health check endpoint with comprehensive service status
fastify.get('/health', async (request, reply) => {
    try {
        // Check database connection
        await prisma.$queryRaw `SELECT 1`;
        // Check all services
        const [tokenHealth, sunoHealth, collaborationHealth, analyticsHealth] = await Promise.all([
            tokenManager.healthCheck(),
            sunoService.healthCheck(),
            collaborationService.healthCheck(),
            analyticsService.healthCheck()
        ]);
        const services = {
            database: 'healthy',
            tokenManager: tokenHealth ? 'healthy' : 'degraded',
            sunoService: sunoHealth ? 'healthy' : 'degraded',
            collaborationService: collaborationHealth ? 'healthy' : 'degraded',
            analyticsService: analyticsHealth ? 'healthy' : 'degraded'
        };
        const overallHealth = Object.values(services).every(status => status === 'healthy');
        return {
            status: overallHealth ? 'healthy' : 'degraded',
            timestamp: new Date().toISOString(),
            version: shared_utils_1.API.VERSION,
            environment: process.env.NODE_ENV || shared_utils_1.ENVIRONMENTS.DEVELOPMENT,
            uptime: process.uptime(),
            services,
            activeUsers: await analyticsService.getActiveUserCount(),
            tokenPoolSize: await tokenPoolService.getPoolSize()
        };
    }
    catch (error) {
        fastify.log.error('Health check failed: %s', error);
        return reply.code(503).send({
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            error: 'Service unavailable'
        });
    }
});
// API routes registration
async function registerRoutes() {
    // Public routes (no auth required)
    await fastify.register(auth_1.authRoutes, { prefix: '/api/auth' });
    await fastify.register(stripe_1.stripeRoutes, { prefix: '/api/stripe' });
    await fastify.register((0, extension_1.extensionRoutes)(userExtensionService), { prefix: '/api/extension' });
    // Protected routes (auth required)
    fastify.addHook('onRequest', auth_2.authMiddleware);
    // Token management routes
    await fastify.register((0, tokens_1.tokenRoutes)(tokenManager, tokenPoolService), {
        prefix: '/api/tokens'
    });
    // Generation routes with Suno integration
    await fastify.register((0, generation_1.generationRoutes)(sunoService, analyticsService), {
        prefix: '/api/generation'
    });
    // Collaboration routes with WebSocket support
    await fastify.register((0, collaboration_1.collaborationRoutes)(collaborationService), {
        prefix: '/api/collaboration'
    });
    // User management routes
    await fastify.register((0, user_1.userRoutes)(prisma, tokenManager, userExtensionService), {
        prefix: '/api/user'
    });
    // NFT marketplace routes
    await fastify.register((0, nft_1.nftRoutes)(fastify, prisma, tokenManager), {
        prefix: '/api/nft'
    });
    // Analytics routes
    await fastify.register((0, analytics_1.analyticsRoutes)(fastify, analyticsService), {
        prefix: '/api/analytics'
    });
}
// Graceful shutdown
async function gracefulShutdown(signal) {
    fastify.log.info(`Received ${signal}, shutting down gracefully...`);
    // Close WebSocket connections
    io.close();
    // Close database connections
    await prisma.$disconnect();
    // Close all services
    await Promise.all([
        tokenManager.close(),
        sunoService.close(),
        collaborationService.close(),
        analyticsService.close(),
        tokenPoolService.close()
    ]);
    // Close server
    await fastify.close();
    fastify.log.info('Shutdown complete');
    process.exit(0);
}
// Start server
async function start() {
    try {
        // Initialize database connection
        await prisma.$connect();
        fastify.log.info('Database connected successfully');
        // Initialize token pool
        await tokenPoolService.initialize();
        fastify.log.info('Token pool initialized');
        // Register plugins and routes
        await registerPlugins();
        await registerRoutes();
        // Setup WebSocket
        (0, websocketService_1.setupWebSocket)(io, collaborationService, analyticsService);
        // Start HTTP server
        const port = parseInt(process.env.PORT || '3001');
        const host = process.env.HOST || '0.0.0.0';
        await fastify.listen({ port, host });
        fastify.log.info(`🚀 Super-Son1k-2.0 Backend running on ${host}:${port}`);
        fastify.log.info(`📊 Environment: ${process.env.NODE_ENV || shared_utils_1.ENVIRONMENTS.DEVELOPMENT}`);
        fastify.log.info(`🔗 WebSocket server ready`);
        fastify.log.info(`🎵 Suno integration active`);
        fastify.log.info(`🔐 Advanced token management system active`);
        fastify.log.info(`👥 User extension system active`);
        fastify.log.info(`📈 Analytics and monitoring active`);
        // Handle shutdown signals
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            fastify.log.error('Uncaught Exception: %s', error);
            gracefulShutdown('uncaughtException');
        });
        process.on('unhandledRejection', (reason, promise) => {
            fastify.log.error('Unhandled Rejection at: %s, reason: %s', promise, reason);
            gracefulShutdown('unhandledRejection');
        });
    }
    catch (error) {
        fastify.log.error('Failed to start server: %s', error);
        process.exit(1);
    }
}
// Start the server
start();
//# sourceMappingURL=index.js.map