import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import axios from "axios";
import Sidebar from "@/components/EditorComponents/Sidebar";
import { authEnpoints } from "@/endpoints/auth.endpoints";
import { useWebsocket } from "@/endpoints/useWebsocket";
import { useProjectCollab } from "./hooks/useProjectCollab";
import { treeToFileSystem } from "@/components/Editor/file-and-folder-system/folder-to-tree";
import { toFileUri } from "@/components/Editor/vfs-auto-import";
import { applyRemotePresence } from "./hooks/presenceHelpers";
import { MessageSquare, CodeSquareIcon, Search, Copy, AlertCircle } from 'lucide-react'
import { useNavigate, useParams } from "react-router-dom";
import * as monaco from 'monaco-editor';
import { FileSystemNode } from "@/components/EditorComponents/EditorTypes";
import toast from "react-hot-toast";
import { RoomEnpoints } from "@/endpoints/room.endpoints";
import { Input } from "@/components/ui/input";
import CodeEditorCollab from "@/components/Editor/collab-code-editor";


interface WebsocketMessage {
    type: string;
    data?: any;
    error: string | null;
    message: string;
}

function generateRandomColorFromId(userId: string) {
    let hash = 0;
    const idString = userId.toString();

    for (let i = 0; i < idString.length; i++) {
        const char = idString.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }

    console.log('hash is: ', hash)
    const r = Math.abs(hash) % 200;
    const g = Math.abs(hash >> 8) % 200;
    const b = Math.abs(hash >> 16) % 200;

    return `rgb(${r}, ${g}, ${b})`
}


function generateRandomIcon(name: string, userId: string) {
    const inital = name.split(' ').map(function (str) {
        return str ? str[0].toUpperCase() : ''
    }).join('');

    const canvas = document.createElement('canvas');
    const radius = 20;
    const margin = 6;
    canvas.width = radius * 2 + margin * 2;
    canvas.height = radius * 2 + margin * 2;

    const ctx = canvas.getContext('2d');

    // Background
    ctx.beginPath();
    ctx.arc(radius + margin, radius + margin, radius, 0, 2 * Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = generateRandomColorFromId(userId);
    ctx.fill();

    //Initials

    ctx.fillStyle = 'white';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(inital, radius + margin, radius + margin + 1);

    return canvas.toDataURL();
}

const avatarCache = new Map();
function getAvatar(name: string, userId: string) {
    const cacheKey = userId
    if (!avatarCache.has(cacheKey)) {
        avatarCache.set(cacheKey, generateRandomIcon(name, userId))
    }
    return avatarCache.get(cacheKey)
}

export default function CollabWorkSpace() {
    const messageRef = useRef<null | HTMLDivElement>(null)
    const lastCursorPresence = useRef(0);
    const pendinRemoteOpens = useRef<Set<string>>(new Set());
    const navigate = useNavigate();
    const { roomId } = useParams();
    const { user } = authEnpoints();
    const { getSingleRoom } = RoomEnpoints();

    const [roomInfo, setRoomInfo] = useState<{ name: string, projectId?: string | null, roomCode: string } | null>({
        name: '',
        projectId: '',
        roomCode: ''
    });
    const hasProject = Boolean(roomInfo?.projectId);

    const [newMessage, setNewMessage] = useState('');
    const [tree, setTree] = useState<FileSystemNode[]>([]);
    const [activeFile, setActiveFile] = useState("");
    const [openTab, setOpenTab] = useState<string[]>([]);
    const [loadingFiles, setLoadingFiles] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(false);
    const [showChat, setShowChat] = useState(true);
    const [showEditor, setShowEditor] = useState(false);
    const [editorInstance, setEditorInstance] = useState<monaco.editor.IStandaloneCodeEditor | null>(null);
    const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 })
    const presenceDecos = useRef<Map<string, string[]>>(new Map())
    const presenceColor = useRef<Map<string, string>>(new Map());


    useEffect(() => {
        const getRoomDetails = async () => {
            setLoading(true);
            try {
                const roomDetails = await getSingleRoom(roomId);
                console.log("Room Details are: ", roomDetails);
                if (roomDetails.data.success === true) {
                    const room = roomDetails.data.room;
                    let projectId:string;
                    if(room.projectId){
                        projectId = room.projectId
                    } else if(roomDetails.data.projectId){
                        projectId = roomDetails.data.projectId
                    }

                    setRoomInfo({ name: roomDetails.data.room.name, projectId: projectId, roomCode: roomDetails.data.room.roomCode });
                } else {
                    toast.error("Room Not found please check the roomcode and try again");
                    navigate('/')
                }
            } catch (error) {
                console.error("Failed to get the room details");
                toast.error("Failed to get the room details");
                return;
            } finally {
                setLoading(false);
            }
        }
        if (roomId) { getRoomDetails() }
    }, [roomId, navigate, getSingleRoom]);

    useEffect(() => {
        if (!hasProject) {
            setShowChat(true);
            setShowEditor(false);
        } else {
            setShowChat(false);
            setShowEditor(true);
        }
    }, [hasProject]);

    const fetchProjectFiles = useCallback(async (projectId: string) => {
        // console.log("Room info is: ", roomInfo, " and has project: ", hasProject);
        if (!projectId || !hasProject) return;

        try {
            setLoading(true);
            const res = await axios.get(`${import.meta.env.VITE_PROJECT_URL}/${projectId}/files`, {
                withCredentials: true
            });

            console.log('Files fetched successfully:', res.data);
            const transformedTree = treeToFileSystem(res.data.tree);
            setTree(transformedTree);
            console.log("Editor is: ", editorInstance)
        } catch (error) {
            console.error("Failed to fetch project files:", error);
            toast.error("Failed to load project files");
        } finally {
            setLoading(false);
        }
    }, [hasProject, editorInstance]);


    const handleMessage = useCallback((message: WebsocketMessage) => {
        if (message.type === 'room_joined') {
            toast.success("Room Joined successfully")
        };
        if (['room_joined', 'user_joined', 'user_left', 'room_left'].includes(message.type)) {
            if (hasProject && roomInfo?.projectId) {
                fetchProjectFiles(roomInfo?.projectId)
            }
        }
    }, [roomInfo.projectId, hasProject, fetchProjectFiles]);

    const handleConnected = useCallback(() => {
        console.log("Socket Connected successfully");
        toast.success('Socket Connected successfully')
    }, []);

    const {
        isConnected,
        userRole,
        participants,
        messages,
        openFile,
        closeFile,
        sendPresence,
        scrollTrigger,
        sendChatMessage,
        sendYUpdate
    } = useWebsocket({
        roomId: roomId,
        userId: user.id,
        onConnected: handleConnected,
        onMessage: handleMessage,
        collabHandlers: {
            onInitialSync: (fp, update) => collab.handleInitialSync(fp, update),
            onRemoteUpdate: (fp, update) => collab.handleRemoteUpdate(fp, update),
            onPresence: (p) => {
                console.log('Presence received:', p);
                if (!p || p.filePath !== activeFile) return;
                if (p.userId === user.id) return;
                const model = monaco.editor.getModel(toFileUri(p.filePath));
                if (!model) return;
                const editor = monaco.editor.getEditors().find(e => e.getModel() === model) as monaco.editor.IStandaloneCodeEditor;
                if (!editor) return;
                if (!presenceColor.current.has(p.userId)) {
                    const c = 'hsl(' + (Math.abs(p.userId!.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % 360) + ' 80% 55%)';
                    presenceColor.current.set(p.userId, c);
                }
                const color = presenceColor.current.get(p.userId);
                const prev = presenceDecos.current.get(p.userId) || [];
                const newDocs = applyRemotePresence(
                    editor,
                    p.userId,
                    {
                        cursor: p.cursor,
                        selection: p.selection,
                        color,
                    },
                    prev,
                )
                presenceDecos.current.set(p.userId, newDocs)
            },
            onFileOpenedByOthers(info) {
                console.log(`${info.userId} opened ${info.filePath}`)
                if (!findByNodePath(tree, info.filePath)) {
                    pendinRemoteOpens.current.add(info.filePath);
                    return;
                }
                if (activeFile !== info.filePath) {
                    handleFileSelect(info.filePath)
                }
            },
            onFileClosedByOthers(info) {
                console.log(`${info.userId} closed ${info.filePath}`)
                presenceDecos.current.delete(info.userId)
                // Close the tab locally if it's open
                setOpenTab(prev => prev.filter(fp => fp !== info.filePath))
                setActiveFile(prev => prev === info.filePath ? '' : prev)
            },
        }
    });

    const collab = useProjectCollab({
        roomId,
        userId: user.id,
        editor: hasProject ? editorInstance : null,
        projectId: hasProject ? roomInfo?.projectId || '' : '',
        openFile: hasProject ? openFile : () => { },
        closeFile: hasProject ? closeFile : () => { },
        userRole,
        sendPresence: hasProject ? sendPresence : () => { },
        sendYUpdate: hasProject ? sendYUpdate : () => { },
    })

    const { openFileCollab } = collab;




    useEffect(() => {
        console.log('🔥 SCROLL TRIGGER CHANGED:', scrollTrigger);
        if (messageRef.current) {
            const container = messageRef.current
            container.scrollTop = container.scrollHeight
        }
    }, [scrollTrigger]);


    useEffect(() => {
        if (editorInstance && activeFile) {
            editorInstance.layout();
        }
    }, [editorInstance, activeFile, openTab, openFileCollab]);

    useEffect(() => {
        if (!isConnected) return;
        openTab.forEach(fp => {
            openFileCollab(fp)
        })
    }, [isConnected, openTab, openFileCollab])

    useEffect(() => {
        if (!editorInstance) return;
        const sub = editorInstance.onDidChangeCursorSelection(e => {
            if (!activeFile) return;
            const sel = e.selection;
            const isCollapsed = sel.startLineNumber === sel.endLineNumber && sel.startColumn === sel.endColumn;
            const now = performance.now();
            if (now - lastCursorPresence.current < 300) return;
            lastCursorPresence.current = now;
            if (isCollapsed) {
                sendPresence({
                    filePath: activeFile,
                    cursor: {
                        line: sel.positionLineNumber,
                        column: sel.positionColumn
                    }
                })
            } else {
                sendPresence({
                    filePath: activeFile,
                    cursor: {
                        line: sel.positionLineNumber,
                        column: sel.positionColumn,
                    },
                    selection: {
                        startLine: sel.startLineNumber,
                        endLine: sel.endLineNumber,
                        startColumn: sel.startColumn,
                        endColumn: sel.endColumn,
                    }
                })
            };

        });
        return () => sub.dispose();
    }, [editorInstance, activeFile, sendPresence])



    const updateFileContent = useCallback((tree: FileSystemNode[], filePath: string, content: string) => {
        return tree.map(node => {
            if (node.path === filePath && !node.isFolder) {
                return { ...node, content }
            } else if (node.isFolder) {
                return {
                    ...node, children: updateFileContent(node.children, filePath, content)
                }
            }
            return node;
        })
    }, []);
    const findByNodePath = useCallback((tree: FileSystemNode[], path: string): FileSystemNode | null => {
        for (const node of tree) {
            if (node.path === path) return node;
            if (node.isFolder) {
                const found = findByNodePath(node.children, path)
                if (found) return found;
            }
        }
        return null;
    }, [])

    const handleFileSelect = useCallback(async (filePath: string) => {
        console.log("File path in the handleFile select is: ", filePath)
        if (!filePath || !hasProject) return;
        try {
            const fileNode = findByNodePath(tree, filePath);
            if (!fileNode || fileNode.isFolder) return console.error("File not found or is a folder");

            setActiveFile(filePath);
            if (!openTab.includes(filePath)) setOpenTab(prev => [...prev, filePath]);

            if (!editorInstance) {
                console.warn("[handleFileSelect] Editor not ready yet, deferring file open");
                return;
            }

            collab.openFileCollab(filePath)
        } catch (error) {
            console.error("Failed to fetch the file through handleSelect in collab environment")
        }
    }, [tree, openTab, findByNodePath, hasProject, collab, editorInstance])



    const handleTabClose = useCallback((filePath: string) => {
        const newTabs = openTab.filter(p => p !== filePath);
        setOpenTab(newTabs)
        if (activeFile === filePath && newTabs.length > 0) {
            setActiveFile(newTabs[newTabs.length - 1]);
        } else if (activeFile === filePath && newTabs.length === 0) {
            setActiveFile('')
        }
        collab.closeFileCollab(filePath)
    }, [openTab, activeFile, collab]);

    const handleFileChange = useCallback((filePath: string, content: string) => {
        setTree(prev => updateFileContent(prev, filePath, content))
    }, [updateFileContent])

    const cursorPosition = useCallback((pos: { line: number, column: number }) => {
        setCursorPos(pos);
        const now = performance.now();
        if (now - lastCursorPresence.current < 300) return
        lastCursorPresence.current = now;

        if (activeFile) sendPresence({ filePath: activeFile, cursor: pos })

    }, [activeFile, sendPresence])

    useEffect(() => {
        collab.setReadOnly(userRole === 'viewer')
    }, [userRole, collab]);

    useEffect(() => {
        if (tree.length === 0) return;
        if (pendinRemoteOpens.current.size === 0) return;
        for (const fp of pendinRemoteOpens.current) {
            if (findByNodePath(tree, fp)) {
                handleFileSelect(fp);
                pendinRemoteOpens.current.delete(fp)
            }
        }
    }, [tree, handleFileSelect, findByNodePath])


    const handleEditorMount = useCallback((editor: monaco.editor.IStandaloneCodeEditor) => {
        console.log('[CollabWorkspace] onEditorMount fired, editor received:', !!editor);
        setEditorInstance(editor);
        console.log('[CollabWorkspace] Editor instance state will be updated');
    }, [])

    const handleCopy = useCallback((roomCode: string) => {
        try {
            navigator.clipboard.writeText(roomCode)
                .then(() => {
                    toast.success("Room code copied to clipboard")
                })
                .catch(error => {
                    toast.error('Failed to copy the clipboard and got the error', error)
                })
        } catch (error) {
            console.error("Something went wrong while trying to copy the roomcode", error)
        }
    }, [])
    const handleSendMessage = () => {
        console.log("New message is: ", newMessage);
        if (newMessage.trim() !== "") {
            sendChatMessage(newMessage.trim())
            setNewMessage('')
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSendMessage()
        }
    }

    if (loading || !roomInfo) {
        return (
            <div className='flex items-center m-auto justify-center'>Loading ...</div>
        )
    }

    return (
        <div className="flex flex-col h-screen w-full bg-[#1e1e1e] text-gray-200">

            <header className="w-full border-b border-[#333] bg-[#252526]">
                <div className="flex flex-col gap-4 lg:gap-0 lg:flex-row items-start lg:items-center justify-between px-4 py-3">
                    {hasProject && (
                        <div className="flex items-center gap-2">
                            <button onClick={() => { setShowEditor(true); setShowChat(false); }} className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${showEditor ? 'bg-[#37373d] text-white' : 'bg-[#2d2d31] hover:bg-[#333] text-gray-300'}`} title="Editor" > <CodeSquareIcon size={16} />
                                <span>Editor</span>
                            </button>
                            <button onClick={() => { setShowChat(true); setShowEditor(false); }} className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${showChat ? 'bg-[#37373d] text-white' : 'bg-[#2d2d31] hover:bg-[#333] text-gray-300'}`} title="Chat" > <MessageSquare size={16} />
                                <span>Chat</span>
                            </button>
                        </div>
                    )}

                    {!hasProject && (
                        // <h1 className="text-lg font-semibold">Collaboration Room</h1>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-orange-500/20 text-orange-300 border border-orange-600/40">
                            <AlertCircle size={16} />
                            <span className="text-sm">No project connected</span>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold">{roomInfo?.name || 'Room'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {isConnected ? (
                                <span className="flex items-center gap-1 text-green-400">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                                    </span>
                                    Connected
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 text-orange-400">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
                                    </span>
                                    Connecting...
                                </span>
                            )}
                        </div>
                        <div>
                            Role: <span className="font-medium capitalize text-zinc-200">{userRole}</span>
                        </div>
                        <div>
                            Participants: <span className="font-medium text-zinc-200">{participants.length}</span>
                        </div>
                        {showEditor && (
                            <div className="hidden md:block text-xs text-zinc-400">
                                Ln {cursorPos.line}, Col {cursorPos.column}
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col items-start lg:items-end gap-1">
                        <div className="flex items-center rounded-md border border-zinc-600 bg-[#1e1e1e] text-white overflow-hidden">
                            <span className="px-3 font-mono text-sm tracking-wider">{roomInfo?.roomCode}</span>
                            <button
                                onClick={() => handleCopy(roomInfo.roomCode)}
                                title="Copy room code"
                                className="p-2 transition-colors duration-200 hover:bg-[#333]"
                            >
                                <Copy size={16} />
                            </button>
                        </div>
                        <p className="text-[11px] text-zinc-500">Share this code to invite others.</p>
                    </div>
                </div>

                <div className="px-4 pb-3">
                    <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                        <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-sm font-semibold tracking-wide">Participants</h2>
                                <span className="px-2 py-0.5 rounded bg-[#2d2d31] text-xs text-gray-300">
                                    {participants.length}
                                </span>
                            </div>
                            <div className="relative mb-2">
                                <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                                <Input
                                    placeholder="Search participant"
                                    className="pl-8 h-8 bg-[#1e1e1e] border-[#333] focus-visible:ring-violet-500"
                                />
                            </div>
                            <div className="flex gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-[#333] scrollbar-track-transparent pb-1">
                                {participants.map(user => {
                                    const roleColor =
                                        user.userRole === 'owner'
                                            ? 'bg-green-500/20 text-green-300 border border-green-600/40'
                                            : user.userRole === 'collaborator'
                                                ? 'bg-orange-500/20 text-orange-300 border border-orange-600/40'
                                                : 'bg-blue-500/20 text-blue-300 border border-blue-600/40';
                                    const dotColor =
                                        user.userRole === 'owner'
                                            ? 'bg-green-400'
                                            : user.userRole === 'collaborator'
                                                ? 'bg-orange-400'
                                                : 'bg-blue-400';
                                    return (
                                        <div
                                            key={user.userId}
                                            className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#2d2d31] hover:bg-[#37373d] transition-colors min-w-[210px]"
                                        >
                                            <img
                                                src={getAvatar(user.name, user.userId)}
                                                alt={`${user.name}'s avatar`}
                                                className="h-8 w-8 rounded-full object-cover"
                                            />
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-xs font-semibold truncate">{user.name}</span>
                                                <span className={`mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] leading-none ${roleColor}`}>
                                                    <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
                                                    {user.userRole}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="lg:w-64 flex-none hidden xl:block">
                            {/* Placeholder for future controls */}
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden">
                {hasProject && (
                    <div className={`flex flex-col flex-1 overflow-hidden ${showEditor ? '' : 'hidden'}`}>
                        <div className="flex flex-1 min-h-0">
                            <div className="w-60 border-r border-[#333] bg-[#252526] flex flex-col">
                                <div className="h-9 px-3 flex items-center text-xs font-semibold tracking-wide border-b border-[#333]">
                                    Files
                                </div>
                                <div className="flex-1 overflow-auto">
                                    <Sidebar
                                        items={tree}
                                        activeFilePath={activeFile}
                                        onFileSelect={handleFileSelect}
                                        onDeleteItem={() => { }}
                                        onAddFile={() => { }}
                                        onAddFolder={() => { }}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col flex-1 min-h-0">
                                <div className="h-8 px-3 border-b border-[#333] flex items-center text-xs gap-4 bg-[#1e1e1e]/60 backdrop-blur-sm">
                                    <span className="font-semibold">{roomInfo?.name || 'Room'}</span>
                                    <span className="hidden sm:inline">Role: {userRole}</span>
                                    <span className="hidden sm:inline">Ln {cursorPos.line}, Col {cursorPos.column}</span>
                                </div>
                                <div className="flex-1 min-h-0">
                                    <CodeEditorCollab
                                        items={tree}
                                        activeFile={activeFile}
                                        openTabs={openTab}
                                        onFileChange={handleFileChange}
                                        onTabSelect={handleFileSelect}
                                        onTabClose={handleTabClose}
                                        loadingFiles={loadingFiles}
                                        onCursorPosition={cursorPosition}
                                        onEditorMount={handleEditorMount}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                <div className={`flex flex-col flex-1 h-full ${showChat ? '' : 'hidden'}`}>
                    <div className="px-4 py-2 border-b border-[#333] bg-[#252526]">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Chat</h2>
                            {!hasProject && (
                                <span className="text-xs text-orange-400">Chat-only mode</span>
                            )}
                        </div>
                    </div>
                    <div ref={messageRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-[#333] scrollbar-track-transparent">
                        {messages.map(msg => {
                            const isCurrent = msg.senderId === user.id;
                            const isSystemMsg = msg.senderName === 'System';
                            if (isSystemMsg) {
                                return (
                                    <div key={msg.id} className="text-center my-2">
                                        <span className="text-[11px] cursor-default text-gray-400 bg-[#333] px-2 py-1 rounded-full">
                                            {msg.content}
                                        </span>
                                    </div>
                                );
                            }
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex items-end gap-2 ${isCurrent ? 'justify-end' : 'justify-start'}`}
                                >
                                    {!isCurrent && (
                                        <img
                                            src={getAvatar(msg.senderName, msg.senderId)}
                                            className="h-8 w-8 rounded-full object-cover"
                                            alt={`${msg.senderName} avatar`}
                                        />
                                    )}
                                    <div
                                        className={`max-w-md p-3 rounded-lg shadow-sm relative
                          ${isCurrent
                                                ? 'bg-violet-600 text-white rounded-br-none'
                                                : 'bg-[#2d2d31] text-gray-200 rounded-bl-none'
                                            }`}
                                    >
                                        {!isCurrent && (
                                            <p className="text-[11px] font-semibold mb-1 opacity-80">
                                                {msg.senderName}
                                            </p>
                                        )}
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                            {msg.content}
                                        </p>
                                        <p className="text-[10px] text-right mt-1 opacity-60">
                                            {new Date(msg.timeStamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    {isCurrent && (
                                        <img
                                            src={getAvatar(msg.senderName, msg.senderId)}
                                            className="h-8 w-8 rounded-full object-cover"
                                            alt="Your avatar"
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="border-t border-[#333] p-3 bg-[#252526]">
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSendMessage();
                            }}
                            className="flex items-center gap-2"
                        >
                            <input
                                type="text"
                                value={newMessage}
                                onKeyPress={handleKeyPress}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 border border-[#333] rounded-full py-2 px-4 bg-[#1e1e1e] text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder:text-gray-500"
                            />
                            <button
                                type="submit"
                                className="bg-violet-600 hover:bg-violet-500 active:bg-violet-700 transition-colors text-white rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                title="Send message"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 -translate-x-[1px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h12M12 5l7 7-7 7" />
                                </svg>
                            </button>
                        </form>
                    </div>
                </div>
            </div>

        </div>
    )
}