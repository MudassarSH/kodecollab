import { useCallback, useEffect, useRef } from "react";
import * as monaco from 'monaco-editor';
import { YjsMonacoProvider } from "../providers/YjsMonacoProvider";
import { ensureModelForFile, toFileUri } from "@/components/Editor/vfs-auto-import";
import { getFileExtension, getMonacoLanguage } from "@/components/Editor/file-and-folder-system/FileExtension";

interface Presence {
    userId?: string;
    filePath: string;
    cursor: { line: number, column: number },
    selection?: { startLine: number, startColumn: number, endLine: number, endColumn: number },
    color?: string,
}

interface UseProjectCollabOptions {
    roomId: string;
    projectId: string;
    editor?: monaco.editor.IStandaloneCodeEditor | null;
    userId: string;
    userRole: 'owner' | 'collaborator' | 'viewer';
    openFile: (filePath: string, stateVector?: string) => void;
    closeFile: (filePath: string) => void;
    sendYUpdate: (filePath: string, updateBase64: string) => void;
    sendPresence: (p: Presence) => void;
}

export function useProjectCollab(opts: UseProjectCollabOptions) {

    const providerRef = useRef<Map<string, YjsMonacoProvider>>(new Map());
    const pendings = useRef<Map<string, string[]>>(new Map());
    const defferedOpens = useRef<Set<string>>(new Set());

    const queueUpdate = useCallback((filePath: string, updateBase64: string) => {
        const arr = pendings.current.get(filePath) || [];
        arr.push(updateBase64);
        pendings.current.set(filePath, arr) 
    }, []);

    const flushPendingFor = useCallback((filePath: string) => {
        const provider = providerRef.current.get(filePath);
        if (!provider) return;
        const arr = pendings.current.get(filePath);
        if (!arr || arr.length === 0) return;
        for (const u of arr) {
            provider.applyRemoteUpdate(u);
        }
        pendings.current.delete(filePath);
    }, [])

    const tryEnsureProvider = useCallback((filePath: string, initialUpdateIfNew?: string) => {
        if (providerRef.current.has(filePath)) {
            flushPendingFor(filePath);
            return providerRef.current.get(filePath)
        };

        console.log("Editor is: ", opts.editor)
        if (!opts.editor) return;
        let model = monaco.editor.getModel(toFileUri(filePath));
        if (!model) {
            ensureModelForFile(
                filePath,
                '',
                getMonacoLanguage(getFileExtension(filePath))
            )
            model = monaco.editor.getModel(toFileUri(filePath))
        };

        const provider = new YjsMonacoProvider({
            model,
            editor: opts.editor,
            filePath,
            sendUpdate: opts.sendYUpdate,
            initialBase64Update: initialUpdateIfNew,
            readOnly: opts.userRole === 'viewer'
        });
        providerRef.current.set(filePath, provider);
        flushPendingFor(filePath);
        return provider;
    }, [opts.editor, opts.sendYUpdate, opts.userRole, flushPendingFor])

    const handleInitialSync = useCallback((filePath: string, updateBase64: string) => {
        console.log("handle initial sync in projectcollab triggered with data:", filePath, updateBase64);
        const provider = tryEnsureProvider(filePath, updateBase64);
        if(!provider){
            queueUpdate(filePath, updateBase64)
        }
    }, [tryEnsureProvider, queueUpdate]);

    const handleRemoteUpdate = useCallback((filePath: string, updateBase64: string) => {
        console.log("handle remote update in projectcollab triggered with data:", filePath, updateBase64);
        const provider = providerRef.current.get(filePath);
        if (provider) {
            provider.applyRemoteUpdate(updateBase64);
            return;
        }
        queueUpdate(filePath, updateBase64);
        tryEnsureProvider(filePath);

    }, [queueUpdate, tryEnsureProvider]);

   

    const openFileCollab = useCallback((filePath: string) => {
        console.log("open file collab triggered with data:", filePath);
        if(!opts.editor){
            defferedOpens.current.add(filePath);
            return;
        }
        const existing = providerRef.current.get(filePath) || tryEnsureProvider(filePath);
        const stateVector = existing?.getStateVectorBase64();
        opts.openFile(filePath, stateVector);

        // tryEnsureProvider(filePath);
    }, [opts.openFile])

    const closeFileCollab = useCallback((filePath: string) => {
        console.log("close file collab triggered with data:", filePath);
        opts.closeFile(filePath);
        const provider = providerRef.current.get(filePath);
        if (provider) {
            provider.destroy();
            providerRef.current.delete(filePath);
            pendings.current.delete(filePath)
        }
    }, [opts.closeFile]);

    const setReadOnly = useCallback((ro: boolean) => {
        providerRef.current.forEach(p => p.setReadOnly(ro))
    }, []);

    const destroyAll = useCallback(() => {
        providerRef.current.forEach(d => d.destroy());
        providerRef.current.clear()
        pendings.current.clear()
    }, [])

    useEffect(() => {
        if(!opts.editor) return;
        for (const filePath of pendings.current.keys()){
            tryEnsureProvider(filePath)
        }
        if(defferedOpens.current.size){
            for (const fp of defferedOpens.current){
                openFileCollab(fp);
            }
            defferedOpens.current.clear();
        }
    },[opts.editor, tryEnsureProvider, openFileCollab])
    return {
        openFileCollab,
        closeFileCollab,
        handleRemoteUpdate,
        handleInitialSync,
        setReadOnly,
        destroyAll,
    }
}