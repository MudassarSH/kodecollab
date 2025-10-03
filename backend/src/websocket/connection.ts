import { WebSocketServer } from 'ws'
import * as http from 'http'
import * as jwt from 'jsonwebtoken';
import manageSession from './sessions/manage-session';
import { Request } from 'express';

const JWT_SECRET = process.env.JWT_SECRET as string;

type YjsClientMessage = {
    type: "yjs";
    roomId: string;
    projectId: string;
    subType: 'open_file' | 'close_file' | 'init' | 'update' | 'presence';
    filePath: string;
    update?: string;
    stateVector?: string;
    cursor?: { line: number, column: number };
    selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number };
    color?: string;
}
type SendMessageChat = {
    type: 'send_message'
    roomId: string;
    message: string
}
type JoinedRoom = {
    type: 'room_joined';
    roomId: string
}
type LeaveRoom = {
    type: 'room_left'
    roomId?: string
}
type TypingMessage = {
    type: 'typing';
    roomId: string;
    message: any;
    data?: { isTyping: boolean }
}

type KickUser = {
    type: 'kick_user';
    roomId: string;
    data?: { targetUserId: string }

}
type RoomInfo = {
    type: 'room_info';
    roomId?: string;

}
export type MessageData = JoinedRoom | LeaveRoom | KickUser | RoomInfo | SendMessageChat | TypingMessage | YjsClientMessage;



export interface CustomJwtPayload extends jwt.JwtPayload {
    userId: string
}

let isWebSocketSetup = false;
let wssInstance: WebSocketServer | null = null

export const SetupWebsocketForChat = (server: http.Server) => {

    if (isWebSocketSetup && wssInstance) {
        console.log("Websocket server are already running");
        return wssInstance
    }

    const wss = new WebSocketServer({ noServer: true, path: "/ws/collab" });
    wssInstance = wss
    isWebSocketSetup = true;
    let userCount = 0;


    server.on('upgrade', (req: Request, socket, head) => {
        console.log(`Upgrade request: ${req.url}`);
        console.log(`Cookie: ${JSON.stringify(req.headers.cookie)}`);
        try {
            const url = new URL(req.url, `http://${req.headers.host}`)
            if (url.pathname === '/ws/collab') {
                const cookiesHeader = req.headers.cookie

                console.log("Cookied headers are", cookiesHeader);
                if (!cookiesHeader) {
                    socket.write('HTTP/1.1 404. Unauthorized to access the server \r\n\r\n')
                    socket.destroy();
                    return;
                }

                const cookie = cookiesHeader.split(';').reduce((acc, cookie) => {
                    const [key, ...value] = cookie.trim().split('=');
                    acc[key] = value.join('=');
                    return acc;
                }, {} as Record<string, string>)
                const token = cookie.token;
                console.log("Token is: ", token)
                if (!token) {
                    socket.write("Token not found\r\n\r\n");
                    socket.destroy();
                    return
                }


                let decode: any;
                try {
                    decode = jwt.verify(token, JWT_SECRET) as CustomJwtPayload;
                } catch (error) {
                    console.error(`HTTP/1.1 401 bat token!\r\n\r\n`);
                    socket.destroy();
                    return;
                }
                console.log("Decode code is: ", decode);

                if (!decode || !decode.userId) {
                    socket.write("HTTP/1.1 401 User ID Not found!\r\n\r\n");
                    socket.destroy();
                    return
                };



                wss.handleUpgrade(req, socket, head, (ws) => {
                    (ws as any).userId = decode.userId;
                    (ws as any).username = decode.username || `User_${decode.userId.slice(-4)}`;
                    (ws as any).name = decode.name || decode.username;

                    wss.emit('connection', ws, req)
                })
            }
        } catch (error) {
            socket.write(`Some thing went wrong while parsing the cookie with error ${error}`);
            socket.destroy();
            return
        }
    })

    const interval = setInterval(() => {
        wss.clients.forEach((ws: any) => {
            if (ws.isAlive === false) {
                console.log("[Heartbeat].Terminating the stale socket connection");
                return ws.terminate();
            }
            ws.isAlive = false;
            try {
                ws.ping()
            } catch (error) {
                console.error('[PING_ERROR]', error);
            }
        })
    }, 30000)

    wss.on('close', () => clearInterval(interval))

    wss.on('connection', async (ws, req) => {
        const userId = (ws as any).userId;
        const username = (ws as any).username;
        const name = (ws as any).name;
        (ws as any).isAlive = true;
        console.log("Number of user connected", ++userCount);
        console.log(`User ${username} (${userId}) connected to chat WebSocket`);

        ws.on('pong', () => {
            (ws as any).isAlive = true;
        })
        const session = manageSession.addUserSession(userId, ws, username, name);
        ws.send(JSON.stringify({
            type: 'connected',
            data: {
                userId: session.userId,
                name: session.name,
                username: session.username,
                timeStamp: new Date(),
                messsage: "Connected to the server"
            }
        }));

        ws.on('message', async (raw) => {
            try {
                const messageText: MessageData = JSON.parse(raw.toString());
                console.log(`Received Message is: ${messageText}`);
                switch (messageText.type) {
                    case 'room_joined':
                        if (!messageText.roomId) {
                            ws.send(JSON.stringify({
                                error: "no_roomId",
                                message: "JOIN_FAILED. There is no room by that roomID or roomId is invalid"
                            }))
                            return
                        }

                        const joinSuccess = await manageSession.joinRoom(userId, messageText?.roomId);
                        if (joinSuccess) {
                            console.log(`User ${userId} successfully joined room ${messageText.roomId}. Preparing response...`);
                            const roomMessages = await manageSession.getTheMessages(messageText.roomId, 20);
                            const participants = manageSession.getActiveRoomParticipants(messageText.roomId);
                            const userSession = manageSession.getUserSession(userId);
                            console.log("Sending 'room_joined' confirmation to client.");
                            const response = {
                                type: 'room_joined',
                                data: {
                                    roomId: messageText.roomId,
                                    previousMessages: roomMessages,
                                    participants: participants,
                                    userRole: userSession?.userRole || 'viewer',
                                    message: "You joined the room successfully"
                                }
                            }
                            ws.send(JSON.stringify(response));
                        } else {

                        }
                        break;
                    case 'room_left':
                        await manageSession.leaveRoom(userId);
                        ws.send(JSON.stringify({
                            type: 'leave_room',
                            userId,
                            data: { success: true, message: "You left the room successfully" },
                        }));
                        break;
                    case 'room_info':
                        if (!messageText.roomId) {
                            ws.send(JSON.stringify({
                                error: "no_roomID",
                                message: "Room ID is required to get the room infor, you know that"
                            }))
                            return
                        };
                        const messages = await manageSession.getTheMessages(messageText.roomId, 30);
                        const participants = manageSession.getActiveRoomParticipants(messageText.roomId);

                        ws.send(JSON.stringify({
                            type: 'room_info',
                            data: {
                                roomId: messageText.roomId,
                                messages,
                                participants,
                                messsage: "Room info fetched successfully"
                            }

                        }));
                        break;
                    case 'send_message':
                        if (!messageText.roomId || !messageText.message) {
                            ws.send(JSON.stringify({
                                error: "no_roomID or message is empty",
                                message: "Room ID is required to get the room infor, you know that"
                            }))
                            return
                        };

                        const sendSuccess = await manageSession.sendMessageToRoom(userId, messageText.roomId, messageText.message);
                        if (!sendSuccess) {
                            ws.send(JSON.stringify({
                                error: "message_sent_failed",
                                message: "Failed to send the message"
                            }))
                        };
                        break;

                    case 'typing':
                        if (!messageText.roomId || !messageText.message) {
                            ws.send(JSON.stringify({
                                error: "no_roomID or message is empty",
                                message: "Room ID is required to get the room infor, you know that"
                            }))
                            return
                        };
                        const userSession = manageSession.getUserSession(userId);
                        if (userSession && userSession.currentRoomId) {
                            await manageSession.broadcastToRoom(userSession.currentRoomId, {
                                type: "typing",
                                data: {
                                    userId,
                                    username,
                                    name,
                                    isTyping: messageText.data?.isTyping || false
                                }
                            })
                        }
                        break;
                    case "kick_user":
                        const targetUserId = messageText.data?.targetUserId;
                        if (!targetUserId) {
                            ws.send(JSON.stringify({
                                type: "user_kicked_error",
                                data: { success: false, error: "NO_TARGET_USERID", message: "Target user id is not provided" }
                            }))
                            return
                        }

                        const kickSuccess = await manageSession.kickUser(userId, messageText.data?.targetUserId as string);

                        if (kickSuccess) {
                            ws.send(JSON.stringify({
                                type: 'kick_user_result',
                                data: {
                                    kickSuccess,
                                    targetUserId: messageText.data?.targetUserId,
                                    message: kickSuccess ? 'User Kicked Successfully' : "Kick Failed"
                                }
                            }))
                        }
                        break;
                    case 'yjs':
                        if (!messageText.roomId) {
                            ws.send(JSON.stringify({
                                type: "room_id_Error",
                                message: "user is required in room to start the yjs operation"
                            }))
                            return
                        }
                        await manageSession.handleYjsMessages(userId, messageText.roomId, {
                            subType: messageText.subType,
                            filePath: messageText.filePath,
                            update: messageText.update,
                            stateVector: messageText.stateVector,
                            cursor: messageText.cursor,
                            selection: messageText.selection,
                            color: messageText.color,
                        })
                        break;
                    default:
                        ws.send(JSON.stringify({
                            type: 'error',
                            data: {
                                code: "UNKNOWN_USECASE",
                                message: `Unknown Type is being added ${(messageText as any).type}`
                            }
                        }))
                }
            } catch (error) {
                console.error('Error processing WebSocket message:', error);
                ws.send(JSON.stringify({
                    type: 'error',
                    message: 'Invalid message format'
                }));
            }

        });

        ws.on('close', (code, reason) => {
            console.log(`WS CLOSE user=${userId} code=${code} reason=${reason.toString()}`);
            manageSession.removeUserSession(userId, ws);
        })
        ws.on('error', (error) => {
            console.error(`WebSocket error for user ${userId}: ${error}`);
            manageSession.removeUserSession(userId, ws)
        })

        return wss
    })
}