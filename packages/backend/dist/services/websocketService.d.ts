/**
 * WebSocket Service
 * Handles real-time communication for collaboration features
 */
import { Server as SocketIOServer } from 'socket.io';
import { CollaborationService } from './collaborationService';
import { AnalyticsService } from './analyticsService';
export interface SocketUser {
    id: string;
    username: string;
    tier: string;
    roomId?: string;
}
export interface CollaborationEvent {
    type: 'join' | 'leave' | 'message' | 'generation' | 'update';
    data: any;
    timestamp: Date;
    userId: string;
}
export declare function setupWebSocket(io: SocketIOServer, collaborationService: CollaborationService, analyticsService: AnalyticsService): {
    broadcastNotification: (message: string, type?: string) => void;
    sendUserNotification: (userId: string, message: string, type?: string) => void;
    sendRoomNotification: (roomId: string, message: string, type?: string) => void;
    getConnectedUsersCount: () => number;
    getRoomUsers: (roomId: string) => SocketUser[];
};
//# sourceMappingURL=websocketService.d.ts.map