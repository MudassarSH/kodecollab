import { WebSocket } from "ws";
import prismaDb from "../../lib/prismaDb";
import * as Y from 'yjs';
import { getOrCreateDoc, removeClientFromDoc } from '../docs/docManager'

interface UserSession {
    userId: string;
    username: string;
    name: string;
    ws: WebSocket;
    avatar?: string;
    currentRoomId: string | null;
    userRole: 'owner' | 'collaborator' | 'viewer';
    joinedAt: Date;
    lastActivity: Date;
    activeFile?: string;
    lastPresenceSent?: number;
    lastPresence?: {
        filePath?: string;
        cursor?: { line: number, column: number };
        selectionKey?: string;
    };
    ydocListeners?: Map<string, (update: Uint8Array, origin: any) => void>
}

interface ChatMessage {
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    roomId: string;
    metadata?: any;
    timeStamp: Date;
    type: 'text' | 'system'
}

class SessionManager {
    private activeSessions: Map<string, UserSession> = new Map();
    private userConnection: Map<string, Set<WebSocket>> = new Map();
    private roomProjects: Map<string, string> = new Map();
    private roomMembers: Map<string, Set<string>> = new Map();


    //Allows to add the user to the current session user List
    addUserSession(userId: string, ws: WebSocket, username: string, name: string): UserSession {
        this.removeUserSession(userId, ws)

        const userSession: UserSession = {
            userId,
            username,
            name,
            currentRoomId: null,
            joinedAt: new Date(),
            lastActivity: new Date,
            userRole: 'viewer',
            ws,
            ydocListeners: new Map(),
        }

        this.activeSessions.set(userId, userSession);
        if (!this.userConnection.has(userId)) {
            this.userConnection.set(userId, new Set())
        }
        this.userConnection.get(userId)!.add(ws);
        console.log(`User ${username} (${userId}) connected to session manager`);
        return userSession
    }

    //Remove the user from the room/system (when disconnect)
    removeUserSession(userId: string, ws: WebSocket): void {
        const userSession = this.activeSessions.get(userId);
        if (!userSession) return;
        if (userSession) {
            if (userSession.currentRoomId) {
                this.leaveRoom(userId)
            }
            this.activeSessions.delete(userId)
        }

        const connections = this.userConnection.get(userId);
        if (connections) {
            connections.delete(ws);
            if (connections.size === 0) {
                this.userConnection.delete(userId)
            }
        }

        console.log(`User ${userId} disconnected from the session`)
    }

    async joinRoom(userId: string, roomId: string): Promise<boolean> {
        try {
            const userSession = this.activeSessions.get(userId);
            if (!userSession) {
                console.log(`No active session for user ${userId}`)
                return false
            }
            const room = await prismaDb.room.findFirst({
                where: {
                    id: roomId
                },
                include: {
                    participants: true,
                    project: true,
                }
            });

            if (!room) {
                console.log(`There is no room with the roomId ${roomId}`)
                return false
            }
            if (room.project) {
                this.roomProjects.set(roomId, room.project.id + '::' + room.project.ownerId)
            }

            if (userSession.currentRoomId && userSession.currentRoomId !== roomId) {
                await this.leaveRoom(userId)
            }

            if (room.ownerId === userId) {
                userSession.userRole = 'owner'
            } else {
                userSession.userRole = 'viewer'
            }

            const isParticipant = room.participants.some(p => p.id === userId);

            if (!isParticipant) {
                await prismaDb.room.update({
                    where: { id: roomId },
                    data: {
                        participants: {
                            connect: { id: userId }
                        }
                    }
                })
            }


            userSession.currentRoomId = roomId;
            userSession.lastActivity = new Date();
            this.activeSessions.set(userId, userSession);
            if (!this.roomMembers.has(roomId)) this.roomMembers.set(roomId, new Set());
            this.roomMembers.get(roomId)?.add(userId);

            await this.addSystemMessage(roomId, `${userSession.name} joined the room`)
            await this.broadcastToRoom(roomId, {
                type: 'user_joined',
                data: {
                    userId,
                    username: userSession.username,
                    name: userSession.name,
                    userRole: userSession.userRole
                }
            }, userId);
            console.log(`User ${userId} joined room ${roomId}`);
            return true

        } catch (error) {
            console.error("Error joining room:", error);
            throw error;
        }
    }

    async leaveRoom(userId: string): Promise<boolean> {
        try {
            const userSession = this.activeSessions.get(userId);

            if (!userSession || !userSession.currentRoomId) return false

            const roomId = userSession.currentRoomId;

            await prismaDb.room.update({
                where: {
                    id: roomId
                },
                data: {
                    participants: {
                        disconnect: {
                            id: userId
                        }
                    }
                }
            })

            userSession.currentRoomId = null;
            userSession.lastActivity = new Date();
            this.activeSessions.set(userId, userSession);

            this.addSystemMessage(roomId, `${userSession.name} left the room`)
            await this.broadcastToRoom(roomId, {
                type: 'user_left',
                data: {
                    userId,
                    username: userSession.name,
                    name: userSession.name
                }
            }, userId);

            console.log(`User ${userId} left the room ${roomId}`)
            return true
        } catch (error) {
            console.error("Error joining room:", error);
            throw error;
        }
    }

    private sendToUser(userId: string, payload: any) {
        const conns = this.userConnection.get(userId);
        if (!conns) return;
        const msg = JSON.stringify(payload);
        conns.forEach(ws => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(msg)
            }
        })
    }

    private forceDisconnect(userId: string, reason?: string) {
        const conns = this.userConnection.get(userId);
        if (!conns) return;
        const msg = JSON.stringify({
            type: 'disconnected',
            data: { reasong: reason || 'Disconnected by the server' }
        });

        conns.forEach(ws => {
            try {
                if (ws.readyState === ws.OPEN) ws.send(msg);
            } catch (error) {
                ws.close(4001, reason || 'Disconnected from the server')
                console.error(error)
            }
        });
        this.removeUserSession(userId, [...conns][0])
    }

    async kickUser(roomOwnerId: string, targetUserId: string): Promise<boolean> {
        try {
            const ownerSession = this.getUserSession(roomOwnerId);
            if (!ownerSession || !ownerSession.currentRoomId) return false

            const roomId = ownerSession.currentRoomId;

            const room = await prismaDb.room.findUnique({
                where: { id: roomId },
                select: { ownerId: true }
            });

            if (!room || room.ownerId !== roomOwnerId || roomOwnerId === targetUserId) {
                return false;
            }

            const targetSession = this.getUserSession(targetUserId);
            const isParticipant = await this.isUserInRoom(targetUserId, roomId);
            if (!isParticipant) {
                return false;
            }

            await prismaDb.room.update({
                where: {
                    id: roomId
                },
                data: {
                    participants: {
                        disconnect: {
                            id: targetUserId
                        }
                    }
                }
            })

            if (targetSession && targetSession.currentRoomId === roomId) {
                targetSession.currentRoomId = null;
                targetSession.lastActivity = new Date();
                this.activeSessions.set(targetUserId, targetSession)
            }

            this.addSystemMessage(roomId, `${targetSession?.name} kicked from the room`);
            await this.broadcastToRoom(roomId, {
                type: 'user_kicked',
                data: {
                    userId: targetUserId,
                    username: targetSession?.username,
                    name: targetSession?.name
                }
            }, targetUserId);

            this.sendToUser(targetUserId, {
                type: 'kicked',
                data: {
                    roomId,
                    message: "You are kicked from the room session"
                }
            })

            this.forceDisconnect(targetUserId, 'Kicked!')
            return true
        } catch (error) {
            console.error('Error kicking user:', error);
            return false
        }
    }

    async getAllRooms(userId: string): Promise<Array<{ id: string, name: string, userCount: number }>> {
        const allRooms = await prismaDb.room.findMany({
            where: { ownerId: userId },
            include: { participants: true }
        })
        return allRooms.map((room) => ({
            id: room.id,
            name: room.name,
            userCount: room.participants.length
        }))
    }

    async sendMessageToRoom(userId: string, roomId: string, content: string): Promise<boolean> {
        try {
            const session = this.activeSessions.get(userId);
            if (!session || !session.currentRoomId) return false;

            const participant = await this.isUserInRoom(userId, roomId);
            if (!participant) {
                console.error(`${session.name} not present in the ${roomId}`);
                return false
            }
            const message = await prismaDb.message.create({
                data: {
                    content: content.trim(),
                    senderId: userId,
                    roomId: roomId
                },
                include: {
                    sender: true
                }
            })

            const messageData: ChatMessage = {
                id: message.id,
                content: message.content,
                senderName: session.name,
                roomId: message.roomId,
                senderId: message.senderId,
                timeStamp: message.createdAt,
                type: 'text',
            }

            this.broadcastToRoom(roomId, {
                type: 'new_message',
                data: messageData
            })

            session.lastActivity = new Date();
            this.activeSessions.set(userId, session)
            return true
        } catch (error) {
            console.error("Error joining room:", error);
            throw error;
        }
    }

    async broadcastToRoom(roomId: string, data: any, excludeUserId?: string): Promise<void> {
        try {

            const members = this.roomMembers.get(roomId);
            if (!members) {
                console.error(`Failed to get members the room of Id ${roomId}`)
                return
            };

            const message = JSON.stringify(data);

            members.forEach((uid) => {
                if (excludeUserId && uid === excludeUserId) return false;

                const connection = this.userConnection.get(uid);
                if (!connection) return;
                connection.forEach(ws => {
                    if (ws.readyState === WebSocket.OPEN) {
                        ws.send(message)
                    }
                })
            });
        } catch (error) {
            console.error("Error joining room:", error);
            throw error;
        }
    }

    private async addSystemMessage(roomId: string, content: string) {
        const systemId = process.env.SYSTEM_ID as string;
        console.log(systemId);
        try {
            const message = await prismaDb.message.create({
                data: {
                    content,
                    roomId,
                    senderId: systemId
                }
            })

            await this.broadcastToRoom(roomId, {
                type: 'new_message',
                data: {
                    id: message.id,
                    content: message.content,
                    timeStamp: message.createdAt,
                    senderId: message.senderId,
                    roomId: message.roomId,
                    type: 'system',
                    senderName: 'System',
                }
            })
        } catch (error) {
            console.error("Failed to send the system message ", error)
            throw error
        }
    }

    async getTheMessages(roomId: string, limit: number = 50): Promise<ChatMessage[]> {
        try {
            const message = await prismaDb.message.findMany({
                where: {
                    roomId: roomId
                },
                include: {
                    sender: true
                },
                orderBy: {
                    createdAt: 'desc'
                },
                take: limit
            });

            return message.reverse().map(msg => ({
                id: msg.id,
                content: msg.content,
                roomId: msg.roomId,
                senderId: msg.senderId,
                senderName: msg.sender?.name || 'Unknown',
                timeStamp: msg.createdAt,
                type: msg.senderId === 'system' ? 'system' : 'text'
            }))
        } catch (error) {
            console.error("Get the error while getting the messages ", error)
            return []
        }
    }

    getActiveRoomParticipants(roomId: string): Array<{ userId: string, name: string, username: string, userRole: string }> {
        const activeParticipants: Array<{ userId: string, name: string, username: string, userRole: string }> = []
        for (const session of this.activeSessions.values()) {
            if (session.currentRoomId === roomId) {
                activeParticipants.push({
                    name: session.name,
                    userId: session.userId,
                    username: session.username,
                    userRole: session.userRole,
                })
            }
        }

        return activeParticipants;
    }

    getUserSession(userId: string) {
        return this.activeSessions.get(userId)
    }

    // These are the yjs/project related socket function
    async handleYjsMessages(userId: string, roomId: string, message: {
        subType: 'open_file' | 'close_file' | 'init' | 'update' | 'presence';
        filePath: string;
        update?: string;
        stateVector?: string;
        cursor?: { line: number, column: number };
        selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number };
        color?: string;
    }) {
        const session = this.activeSessions.get(userId);
        if (!session || session.currentRoomId !== roomId) return;
        let meta = this.getProjectOwner(roomId);

        if (!meta) {
            const room = await prismaDb.room.findFirst({
                where: {
                    id: roomId
                },
                include: {
                    project: true
                }
            });
            if (!room) {
                console.error('[YJS] Room not found', { roomId, userId });
                return;
            }
            if (!room?.project) {
                console.error("No project is linked with the room");
                return
            }
            this.roomProjects.set(roomId, room.project.id + '::' + room.project.ownerId);
            meta = { projectId: room.project.id, ownerId: room.project.ownerId };
        }

        const { projectId, ownerId } = meta;
        if (!projectId) {
            console.error("[YJS] Room has no linked project, ", { roomId, userId })
            return;
        }
        switch (message.subType) {
            case 'open_file':
                this.openFileForEditing(userId, projectId, message?.filePath, ownerId, message?.stateVector as string);
                break;
            case 'close_file':
                this.closeFileForEditing(userId, projectId, message?.filePath, ownerId);
                break;
            case 'init':
                this.initYjsSync(userId, projectId, message?.filePath, ownerId);
                break;
            case 'update':
                this.handleYjsUpdate(userId, projectId, message?.filePath, ownerId, message.update as string);
                break;
            case 'presence':
                this.userPresence(userId, roomId, message.filePath, { cursor: message.cursor, selection: message.selection, color: message.color });
                break;
        }
    }

    async openFileForEditing(userId: string, projectId: string, filePath: string, ownerId: string, stateVector?: string) {
        const session = this.activeSessions.get(userId);
        if (!session) return;

        const docEntry = await getOrCreateDoc(ownerId, projectId, filePath);
        docEntry.client.add(session.ws)

       
        if (!(docEntry as any).broadcastAttached) {
            docEntry.doc.on('update', (update: Uint8Array, origin: any) => {
                const base64 = Buffer.from(update).toString('base64');
                docEntry.client.forEach(ws => {
                    const isOrigin = ws === origin;
                    console.log('[SRV]  considering ws', (ws as any).userId,
                        { isOrigin, ready: ws.readyState });
                    if (ws === origin) return;
                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({
                            type: 'yjs',
                            subType: 'update',
                            filePath,
                            update: base64
                        }))
                    }
                })
            });
            (docEntry as any).broadcastAttached = true;
        }


        session.activeFile = filePath;

        let diff: Uint8Array;
        try {
            if (stateVector) {
                const sv = Buffer.from(stateVector, 'base64');
                diff = Y.encodeStateAsUpdate(docEntry.doc, sv)
                console.log('[SRV] init sent', { filePath, diffSize: diff.length });
            } else {
                diff = Y.encodeStateAsUpdate(docEntry.doc)
                console.log('[SRV] init sent else', { filePath, diffSize: diff.length });
            }
        } catch (error) {
            diff = Y.encodeStateAsUpdate(docEntry.doc)
            console.log('[SRV] init sent catch', { filePath, diffSize: diff.length });

        }

        session.ws.send(JSON.stringify({
            type: 'yjs',
            subType: 'init',
            filePath,
            update: Buffer.from(diff).toString('base64')
        }))

        if (session.currentRoomId) {
            console.log(`"broadcasting the file open to the room for ${filePath}`)
            await this.broadcastToRoom(session.currentRoomId!, {
                type: 'yjs',
                subType: 'open_file',
                userId,
                filePath,
                roomId: session.currentRoomId,
            }, userId)
        }
        return
    }
    async closeFileForEditing(userId: string, projectId: string, filePath: string, ownerId: string) {
        const session = this.activeSessions.get(userId);
        if (!session) return;

        const listner = session.ydocListeners?.get(filePath);
        if (listner) {
            const docEntry = await getOrCreateDoc(ownerId, projectId, filePath);
            docEntry.doc.off('update', listner);
            session.ydocListeners?.delete(filePath);
        }

        removeClientFromDoc(projectId, filePath, session.ws);
        if (session.currentRoomId) {
            await this.broadcastToRoom(session.currentRoomId, {
                type: 'yjs',
                subType: 'close_file',
                userId,
                filePath,
            }, userId)
        }


    }
    private async initYjsSync(userId: string, projectId: string, filePath: string, ownerId: string, stateVector?: string) {
        const session = this.activeSessions.get(userId);
        if (!session) return;

        const docEntry = await getOrCreateDoc(ownerId, projectId, filePath);
        let diff: Uint8Array;
        if (stateVector) {
            const sv = Buffer.from(stateVector, 'base64');
            diff = Y.encodeStateAsUpdate(docEntry.doc, sv)
        } else {
            diff = Y.encodeStateAsUpdate(docEntry.doc)
        }

        session.ws.send(JSON.stringify({
            type: 'yjs',
            subType: 'init',
            filePath,
            update: Buffer.from(diff).toString('base64')
        }))

    }
    private async handleYjsUpdate(userId: string, projectId: string, filePath: string, ownerId: string, update: string) {

        const session = this.activeSessions.get(userId);
        if (!session) return;
        if (session.userRole === 'viewer') return;
        try {
            const docEntry = await getOrCreateDoc(ownerId, projectId, filePath);
            const updateBuffer = Buffer.from(update, 'base64');
            console.log('[SRV] handleYjsUpdate incoming',
                { filePath, from: userId, size: updateBuffer.length, clients: docEntry.client.size });
            Y.applyUpdate(docEntry.doc, updateBuffer, session.ws);
            console.log('[SRV] applyUpdate done (docVersion advanced)');

        } catch (error) {
            console.error("Failed to handle the yjs update");
            session.ws.send(JSON.stringify({
                type: 'yjs',
                subType: 'update',
                code: "APPLY_UPDATE_FAILED",
                message: "GOT ERRROR in HANDLE YJS UPDATE",
            }))
            return
        }
    }

    async sendYjs(ws: WebSocket, payload: any) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(payload))
        }
    }

    async userPresence(userId: string, roomId: string, filePath: string, payload: {
        cursor?: { line: number, column: number };
        selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number };
        color?: string;
    }) {
        const session = this.activeSessions.get(userId);
        if (!session || !session.currentRoomId || session.currentRoomId !== roomId) return;

        const now = Date.now();
        if (session.lastPresenceSent && (now - session.lastPresenceSent) < 200) {
            return;
        }

        const selectionKey = payload.selection ? `${payload.selection.startLine}:${payload.selection.startColumn}:${payload.selection.endLine}:${payload.selection.endColumn}` : '';

        if (session.lastPresence && session.lastPresence.filePath === filePath && JSON.stringify(session.lastPresence.cursor) === JSON.stringify(payload.cursor) && session.lastPresence.selectionKey === selectionKey) return;

        session.lastPresenceSent = now;
        session.lastPresence = {
            filePath,
            cursor: payload.cursor,
            selectionKey
        }
        console.log(`Broadcasting presence for ${userId} on ${filePath}:`, payload);
        await this.broadcastToRoom(roomId, {
            type: 'yjs',
            subType: 'presence',
            userId,
            username: session.username,
            filePath,
            cursor: payload.cursor,
            selection: payload.selection,
            color: payload.color,
        }, userId)

    }

    private getProjectOwner(roomId: string): { projectId: string, ownerId: string } | null {
        const raw = this.roomProjects.get(roomId);
        if (!raw) return null;
        const [projectId, ownerId] = raw.split('::');
        return { projectId, ownerId }
    }

    async isUserInRoom(userId: string, roomId: string): Promise<boolean> {
        try {
            const room = await prismaDb.room.findUnique({
                where: {
                    id: roomId
                },
                include: {
                    participants: true,
                }
            });
            if (!room) return false;

            return room.participants.some((user) => user.id === userId) || false;
        } catch (error) {
            console.error("failed to get the users present in the rooom with error ", error);
            return false
        }
    }
}

export default new SessionManager();