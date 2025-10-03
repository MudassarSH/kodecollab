import * as fs from 'fs/promises';
import WebSocket from 'ws';
import * as Y from 'yjs';
import * as path from 'path';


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
const FLUSH_TIMEOUT = 12000;
const project_root = `./files`;

function docKey(projectId: string, filePath: string) {
    return `${projectId}::${filePath}`
}

async function readFile(storageUserId: string, projectId: string, filePath: string): Promise<string> {
    const absPath = path.join(project_root, storageUserId, projectId, filePath);

    try {
        return await fs.readFile(absPath, 'utf-8');
    } catch (error: any) {
        if (error.code === 'ENOENT') return ''
        throw error
    }
}

async function writeFile(storageUserId: string, projectId: string, filePath: string, content: string) {
    const absPath = path.join(project_root, storageUserId, projectId, filePath);

    await fs.mkdir(path.dirname(absPath), { recursive: true });
    const tmp = absPath + '.tmp';
    await fs.writeFile(tmp, content, 'utf-8');
    await fs.rename(tmp, absPath)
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

