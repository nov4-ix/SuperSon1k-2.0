/**
 * Collaboration Routes
 * Handles real-time collaboration features with WebSocket support
 */
import { FastifyInstance } from 'fastify';
import { CollaborationService } from '../services/collaborationService';
export declare function collaborationRoutes(collaborationService: CollaborationService): (fastify: FastifyInstance) => Promise<void>;
//# sourceMappingURL=collaboration.d.ts.map