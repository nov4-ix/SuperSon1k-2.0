/**
 * Suno Service
 * Handles integration with Suno AI API for music generation
 */
import { TokenManager } from './tokenManager';
export interface GenerationRequest {
    prompt: string;
    style: string;
    duration: number;
    quality: string;
    userId: string;
    generationId: string;
}
export interface GenerationResult {
    status: 'pending' | 'processing' | 'completed' | 'failed';
    sunoId?: string;
    audioUrl?: string;
    metadata?: any;
    estimatedTime?: number;
    error?: string;
}
export declare class SunoService {
    private tokenManager;
    private axiosInstances;
    constructor(tokenManager: TokenManager);
    /**
     * Generate music using Suno API
     */
    generateMusic(request: GenerationRequest): Promise<GenerationResult>;
    /**
     * Check generation status
     */
    checkGenerationStatus(sunoId: string): Promise<GenerationResult>;
    /**
     * Create axios instance for Suno API
     */
    private createAxiosInstance;
    /**
     * Generate tags based on style
     */
    private generateTags;
    /**
     * Estimate generation time based on duration and quality
     */
    private estimateGenerationTime;
    /**
     * Health check for Suno service
     */
    healthCheck(): Promise<boolean>;
    /**
     * Close service and cleanup
     */
    close(): Promise<void>;
}
//# sourceMappingURL=sunoService.d.ts.map