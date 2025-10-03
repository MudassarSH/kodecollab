import path from 'path';
import { LocalStorage } from './localStorage';
import { R2Storage } from './r2-storage';
import { createR2Client } from '../clients/r2-client';
import { Storage } from './storage';

console.log('[storage/index] raw STORAGE_MODE =', process.env.STORAGE_MODE)

let storageInstance: Storage | null = null

export function getStorage(): Storage {
    if (storageInstance) return storageInstance
    const mode = (process.env.STORAGE_MODE!).toLocaleLowerCase();
    console.log('Using STORAGE_MODE=', mode);
    if (mode === 'local') {
        storageInstance = new LocalStorage(path.join(process.cwd(), 'files'));
        return storageInstance
    }
    if (mode === 'r2') {
        const bucket = process.env.R2_BUCKET_NAME;
        if (!bucket) throw new Error('R2_BUCKET_NAME env var required when STORAGE_MODE=r2');
        const client = createR2Client();
        storageInstance = new R2Storage(client, bucket);
        return storageInstance
    }

    throw new Error(`Unknown STORAGE_MODE=${mode}`)
}