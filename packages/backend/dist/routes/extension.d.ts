/**
 * Extension Routes
 * Handles browser extension integration
 */
import { FastifyInstance } from 'fastify';
import { UserExtensionService } from '../services/userExtensionService';
export declare function extensionRoutes(userExtensionService: UserExtensionService): (fastify: FastifyInstance) => Promise<void>;
//# sourceMappingURL=extension.d.ts.map