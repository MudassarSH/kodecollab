import { useState, useEffect, useRef, useCallback } from "react";

interface CollabHandlers {
    onInitialSync?: (filePath: string, updateBase64: string) => void;
    onRemoteUpdate?: (filePath: string, updateBase64: string) => void;
    onRemoveSync?: (filePath: string, updateBase64: string, actor?: string) => void;
    onPresence?: (presence: {
        userId?: string;
        filePath: string;
        cursor?: { line: number, column: number };
        selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number };
        color?: string
    }) => void;
    onFileOpenedByOthers?: (info: { userId: string, filePath: string }) => void;
    onFileClosedByOthers?: (info: { userId: string, filePath: string }) => void;
    onError?: (err: { filePath?: string, code: string, message: string }) => void;
}



interface WebsocketMessage {
    type: string;
    subType?: string;
    data?: any;
    error: string | null;
    message: string;
    update?: string;
    filePath?: string;
    code?: string;
    userId?: string;
    cursor?: { line: number, column: number };
    selection: { startLine: number, startColumn: number, endLine: number, endColumn: number };
    color?: string;
    roomId?: string;
    stateVector?: string;
}

interface UseWebsokcetProps {
    roomId?: string;
    userId: string;
    onMessage?: (message: WebsocketMessage) => void;
    onConnected?: () => void;
    onDisconnected?: () => void;
    collabHandlers?: CollabHandlers;
}



export const useWebsocket = (props: UseWebsokcetProps) => {
    const { roomId, userId, onMessage, onConnected, onDisconnected, collabHandlers } = props;
    const [isConnected, setIsConnected] = useState(false);
    const [messages, setMessages] = useState<any[]>([]);
    const [scrollTrigger, setScrollTrigger] = useState(0);
    const [participants, setParticipants] = useState<any[]>([]);
    const [userRole, setUserRole] = useState<'owner' | 'collaborator' | 'viewer'>('viewer');

    const wsRef = useRef<WebSocket | null>(null);
    const isConnectingRef = useRef(false);
    const mountedRef = useRef(false);
    const joinSentRef = useRef(false);
    const reconnectAttemptRef = useRef(0);
    const manualCloseRef = useRef(false);

    const heartbeatRef = useRef<number | null>(null);
    
    const onMessageRef = useRef(onMessage)
    const onConnectedRef = useRef(onConnected)
    const onDisconnectedRef = useRef(onDisconnected)
    const collabHandlersRef = useRef(collabHandlers)

    useEffect(() => { onMessageRef.current = onMessage }, [onMessage])
    useEffect(() => { onConnectedRef.current = onConnected }, [onConnected])
    useEffect(() => { onDisconnectedRef.current = onDisconnected }, [onDisconnected])
    useEffect(() => { collabHandlersRef.current = collabHandlers }, [collabHandlers]);

    const stopHeartBeat = useCallback(() => {
        if (heartbeatRef.current) {
            clearInterval(heartbeatRef.current);
            heartbeatRef.current = null;
        }
    }, [])


    const scheduledReconnect = useCallback(() => {
        if (manualCloseRef.current) return;
        const attempt = reconnectAttemptRef.current++;
        const delay = Math.min(10000, 500 * Math.pow(2, attempt));
        console.log(`Reconnecting in ${delay}ms (attempt ${attempt})`);
        setTimeout(() => {
            if (!manualCloseRef.current) connect();
        }, delay);
    }, []);


   
    const sendMessage = useCallback((message: any) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            console.log("Websocket message is: ", message)
            wsRef.current.send(JSON.stringify(message))
        } else {
            console.warn('[WS] Tried to send while not open', message);
        }
    }, []);


    const connect = useCallback(() => {

        if (isConnectingRef.current) return;

        if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
            console.log("WebSocket is already connected or connecting.");
            return;
        }
        if (wsRef.current) {
            try { wsRef.current.close(); } catch (e) { console.warn(e) }
            wsRef.current = null;
        }
        try {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${import.meta.env.VITE_BACKEND_HOST}/ws/collab`;

            isConnectingRef.current = true;
            wsRef.current = new WebSocket(wsUrl);

            wsRef.current.onopen = () => {
                console.log('[WS OPEN] websocket connected');
                isConnectingRef.current = false;
                setIsConnected(true);
                reconnectAttemptRef.current = 0;

                onConnectedRef?.current?.();
                joinSentRef.current = false


                if (roomId && !joinSentRef.current) {
                    sendMessage({
                        type: 'room_joined',
                        roomId: roomId,
                        userId: userId,
                    })
                    joinSentRef.current = true;
                }
            };

            wsRef.current.onmessage = (event) => {
                let data: WebsocketMessage
                try {
                    try { data = JSON.parse(event.data); } catch { return; }
                    switch (data.type) {
                        case 'connected':
                            console.log("Websocket connected to server");
                            break;

                        case 'room_joined':
                            setMessages(data.data.previousMessages || []);
                            setParticipants(data.data.participants || []);
                            setUserRole(data.data.userRole || 'viewer');
                            break;
                        case 'new_message':
                            setMessages(prev => [...prev, data.data]);
                            setScrollTrigger(prev => prev + 1)
                            break;
                        case 'user_joined':
                            setParticipants(prev => {
                                const exists = prev.find(p => p.userId === data.data.userId);
                                if (!exists) {
                                    return [...prev, data.data]
                                }
                                return prev
                            });
                            break;
                        case 'user_left':
                            setParticipants(prev =>
                                prev.filter(p => p.userId !== data.data.userId)
                            )
                            break;
                        case 'yjs': {
                            console.log("Yjs Function is triggered and data recieved", data)
                            const st = data.subType;
                            const handlers = collabHandlersRef.current;
                            switch (st) {
                                case 'init':
                                    console.log("Yjs init Function is triggered and data recieved", data.filePath);
                                    handlers?.onInitialSync?.(data.filePath, data.update);
                                    break;
                                case 'update':
                                    console.log('[CLI-B] received yjs update', { filePath: data.filePath, len: data.update?.length });
                                    handlers?.onRemoteUpdate?.(data.filePath, data.update);
                                    break;
                                case 'presence':
                                    console.log("Yjs presence Function is triggered and data recieved", data.filePath, data.userId);
                                    handlers?.onPresence?.({
                                        userId: data.userId,
                                        filePath: data.filePath,
                                        cursor: data.cursor,
                                        color: data.color,
                                        selection: data.selection,
                                    });
                                    break;
                                case 'open_file':
                                    console.log("Yjs open_file Function is triggered and data recieved", data.filePath, data.userId);
                                    handlers?.onFileOpenedByOthers?.({
                                        userId: data.userId,
                                        filePath: data.filePath,
                                    });
                                    break;
                                case 'close_file':
                                    console.log("Yjs close_file Function is triggered and data recieved", data.filePath, data.userId);
                                    handlers?.onFileClosedByOthers?.({
                                        userId: data.userId,
                                        filePath: data.filePath,
                                    });
                                    break;
                                case 'error':
                                    console.error("YJS error and data is: ", data)
                                    handlers?.onError?.({
                                        filePath: data.filePath,
                                        code: data.code || 'YJS_ERROR',
                                        message: data.message || "GOT ERROR IN THE YJS CASE"
                                    });
                                    break;
                                default:
                                    console.warn('Unknown yjs subType', st);
                            }
                        }
                            break;
                        default:
                            break;
                    }
                    onMessageRef?.current?.(data)
                } catch (error) {
                    console.error("Error parsing the data for Websocket Message : ", error);
                }
            };

            wsRef.current.onerror = (error) => {
                console.error("Websocket error: ", error);
            }

            wsRef.current.onclose = (evt) => {
                console.log(`Websocket disconnected with code ${evt.code} and reason ${evt.reason}`);
                isConnectingRef.current = false;
                setIsConnected(false);
                onDisconnectedRef?.current?.();
                if (!manualCloseRef.current) scheduledReconnect();
            };

        } catch (error) {
            console.error("Error connecting to the websocket. ", error)
            isConnectingRef.current = false;
        }
    }, [roomId, userId, scheduledReconnect, sendMessage]);


    const openFile = useCallback((filePath: string, stateVectorBase64?: string) => {
        if (!roomId) return;
        sendMessage({
            type: "yjs",
            subType: "open_file",
            roomId,
            filePath,
            stateVector: stateVectorBase64,

        })
    }, [roomId, sendMessage]);

    const closeFile = useCallback((filePath: string) => {
        if (!roomId) return
        sendMessage({
            type: 'yjs',
            subType: 'close_file',
            roomId,
            filePath,
        })
    }, [roomId, sendMessage]);

    const sendYUpdate = useCallback((filePath: string, updateBase64: string) => {
        if (!roomId) return;
        sendMessage({
            type: 'yjs',
            subType: 'update',
            filePath,
            roomId,
            update: updateBase64
        })
    }, [roomId, sendMessage])

    const sendPresence = useCallback((presence: {
        filePath: string;
        cursor?: { line: number, column: number };
        selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number };
        color?: string;
    }) => {
        if (!roomId) return;
        sendMessage({
            type: 'yjs',
            subType: 'presence',
            roomId, 
            ...presence,

        })
    }, [roomId, sendMessage]);

    const joinRoom = useCallback((newRoomId: string) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
        sendMessage({
            type: 'room_joined',
            userId: userId,
            roomId: newRoomId,
        })
    }, [userId, sendMessage]);

    const leaveRoom = useCallback(() => {
        manualCloseRef.current = true;
        sendMessage({
            type: 'leave_room',
            roomId
        });
        try { wsRef.current?.close() } catch (error) { console.error(error) }
    }, [roomId, sendMessage]);

    const sendChatMessage = useCallback((content: string) => {
        if (!roomId) return
        sendMessage({
            type: 'send_message',
            roomId: roomId,
            userId: userId,
            message: content
        })
    }, [roomId, userId, sendMessage])

    useEffect(() => {
        if (!mountedRef.current) {
            mountedRef.current = true;
            manualCloseRef.current = false;
            connect();
        }
        return () => {
            manualCloseRef.current = true;
            stopHeartBeat();
            try {
                wsRef.current?.close()
            } catch (error) {
                console.error(error)
            }
        }
    }, [connect, stopHeartBeat]);

    return {
        isConnected,
        connect,
        userRole,
        joinRoom,
        messages,
        participants,
        scrollTrigger,
        leaveRoom,
        sendChatMessage,
        sendMessage,
        openFile,
        closeFile,
        sendYUpdate,
        sendPresence
    }

}