/**
 * User Routes
 * Handles user management and profile operations
 */
import { FastifyInstance } from 'fastify';
import { TokenManager } from '../services/tokenManager';
import { UserExtensionService } from '../services/userExtensionService';
export declare function userRoutes(prisma: any, tokenManager: TokenManager, userExtensionService: UserExtensionService): (fastify: FastifyInstance) => Promise<void>;
//# sourceMappingURL=user.d.ts.map