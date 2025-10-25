/**
 * Collaboration Service
 * Handles real-time collaboration features
 */
import { PrismaClient } from '@prisma/client';
import { TokenManager } from './tokenManager';
export interface CollaborationRoom {
    id: string;
    name: string;
    description: string;
    isPublic: boolean;
    ownerId: string;
    members: string[];
    createdAt: Date;
    updatedAt: Date;
}
export interface JoinRoomResult {
    success: boolean;
    room?: CollaborationRoom;
    message?: string;
}
export declare class CollaborationService {
    private prisma;
    private tokenManager;
    constructor(prisma: PrismaClient, tokenManager: TokenManager);
    /**
     * Create a new collaboration room
     */
    createRoom(data: {
        name: string;
        description: string;
        isPublic: boolean;
        ownerId: string;
    }): Promise<CollaborationRoom>;
    /**
     * Join a collaboration room
     */
    joinRoom(roomId: string, userId: string): Promise<JoinRoomResult>;
    /**
     * Leave a collaboration room
     */
    leaveRoom(roomId: string, userId: string): Promise<boolean>;
    /**
     * Get room details
     */
    getRoom(roomId: string, userId: string): Promise<CollaborationRoom | null>;
    /**
     * Get user's rooms
     */
    getUserRooms(userId: string, options: {
        page: number;
        limit: number;
    }): Promise<{
        rooms: any;
        pagination: {
            page: number;
            limit: number;
            total: any;
            pages: number;
        };
    }>;
    /**
     * Update room settings
     */
    updateRoom(roomId: string, userId: string, updates: {
        name?: string;
        description?: string;
        isPublic?: boolean;
    }): Promise<CollaborationRoom | null>;
    /**
     * Delete room
     */
    deleteRoom(roomId: string, userId: string): Promise<boolean>;
    /**
     * Get public rooms
     */
    getPublicRooms(options: {
        page: number;
        limit: number;
        search?: string;
    }): Promise<{
        rooms: any;
        pagination: {
            page: number;
            limit: number;
            total: any;
            pages: number;
        };
    }>;
    /**
     * Health check for collaboration service
     */
    healthCheck(): Promise<boolean>;
    /**
     * Close service and cleanup
     */
    close(): Promise<void>;
}
//# sourceMappingURL=collaborationService.d.ts.map