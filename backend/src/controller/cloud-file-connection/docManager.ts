import WebSocket from 'ws';
import * as Y from 'yjs';
import { getStorage } from './r2/storage-types';
import { buildFileKey } from './r2/utils/fileKeyHelper';


interface DocEntry {
    doc: Y.Doc;
    filePath: string;
    projectId: string;
    storageUserId: string;
    client: Set<WebSocket>;
    dirty: boolean;
    flushTimer?: NodeJS.Timeout;
    lastWrittenHash?: string | number;
}

const docs = new Map<string, DocEntry>();
const FLUSH_TIMEOUT = 30000;
const storage = getStorage();

function docKey(projectId: string, filePath: string) {
    return `${projectId}::${filePath}`
}

async function readFile(storageUserId: string, projectId: string, filePath: string): Promise<string> {
    try {
        const fileKey = buildFileKey(storageUserId, projectId, filePath);
        const content = await storage.readFile(fileKey);
        return typeof content === 'string' ? content : '';
    } catch (error: any) {
        if (error.code === 'ENOENT') return ''
        throw error
    }
}

async function writeFile(storageUserId: string, projectId: string, filePath: string, content: string) {
    try {
        const FileKey = buildFileKey(storageUserId, projectId, filePath);
        await storage.writeFile(FileKey, content, 'text/plain');
    } catch (error: any) {
        console.error("WRITE FILE ERROR: ", error);
        if (error.code === 'ENOENT') return ''
        throw error
    }
}


function simpleHash(str: string) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 32 + str.charCodeAt(i)) | 0;
    return h >> 0;
}

async function flushEntry(entry: DocEntry) {
    const content = entry.doc.getText('content').toString();
    const h = simpleHash(content);
    if (h === entry.lastWrittenHash) {
        entry.dirty = false;
        return;
    }

    await writeFile(entry.storageUserId, entry.projectId, entry.filePath, content);
    entry.lastWrittenHash = h;
    entry.dirty = false;
}

function scheduleFlush(entry: DocEntry) {
    if (entry.flushTimer) clearTimeout(entry.flushTimer);
    entry.flushTimer = setTimeout(async () => {
        if (!entry.dirty) return
        flushEntry(entry).catch(e => console.error("[FLUSHING_ERROR", e));
    }, FLUSH_TIMEOUT)
}

export async function getOrCreateDoc(storageUserId: string, projectId: string, filePath: string): Promise<DocEntry> {
    const key = docKey(projectId, filePath);
    const existing = docs.get(key);
    if (existing) return existing

    const text = await readFile(storageUserId, projectId, filePath);
    const doc = new Y.Doc();
    doc.getText('content').insert(0, text);
    const entry: DocEntry = {
        doc,
        filePath,
        projectId,
        storageUserId,
        client: new Set(),
        dirty: false
    }

    doc.on('update', () => {
        entry.dirty = true,
        scheduleFlush(entry)
    })

    docs.set(key, entry)
    return entry
}



export async function removeClientFromDoc(projectId: string, filePath: string, ws: WebSocket) {
    const key = docKey(projectId, filePath);
    const entry = docs.get(key)
    if (!entry) return
    entry.client.delete(ws);
    if (entry.client.size === 0) {
        if (entry.dirty) {
            try {
                await flushEntry(entry)
            } catch (error) {
                console.error("FLUSH ERRRO IN REMOVE CLIENT FROM DOC: ", error)
            }
        }
        docs.delete(key)
    }
}

