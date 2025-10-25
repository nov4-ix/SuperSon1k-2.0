/**
 * Token Routes
 * Handles token management operations
 */
import { FastifyInstance } from 'fastify';
import { TokenManager } from '../services/tokenManager';
import { TokenPoolService } from '../services/tokenPoolService';
export declare function tokenRoutes(tokenManager: TokenManager, tokenPoolService: TokenPoolService): (fastify: FastifyInstance) => Promise<void>;
//# sourceMappingURL=tokens.d.ts.map