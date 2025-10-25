/**
 * Generation Routes
 * Handles music generation requests with Suno API integration
 */
import { FastifyInstance } from 'fastify';
import { SunoService } from '../services/sunoService';
import { AnalyticsService } from '../services/analyticsService';
export declare function generationRoutes(sunoService: SunoService, analyticsService: AnalyticsService): (fastify: FastifyInstance) => Promise<void>;
//# sourceMappingURL=generation.d.ts.map