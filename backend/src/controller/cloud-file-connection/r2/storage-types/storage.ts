export interface Storage {
    readFile(key: string, opts?:{returnMeta?:boolean, asStream?:boolean}): Promise<{ text?: string, stream?: any, contentType?: string, lastModified?: Date, etag?: string } | string>,
    writeFile(key: string, data: string | Buffer, contentType?: string): Promise<void>,
    deleteFile(key: string): Promise<void>,
    copyObject(sourceKey: string, destKey: string): Promise<void>,
    listPrefixes(prefix: string): Promise<{ keys: string[], commonPrefixes: string[] }>,
}

export interface StorageContext {
    buildFileKey(userId: string, projectId: string, relativePath: string): string;
    buildProjectPrefix(userId: string, projectId: string): string;
    sanitizeRelativePaths(input: string): string;
}

export function createStorageContext(): StorageContext {
    return {
        buildFileKey(userId, projectId, relativePath) {
            const rel = this.sanitizeRelativePaths(relativePath);
            return `${userId}/${projectId}/${rel}`
        },
        buildProjectPrefix(userId, projectId) {
            return `${userId}/${projectId}`
        },
        sanitizeRelativePaths(input: string) {
            let cleaned = input.replace(/\\/g, '/').trim();
            if (cleaned.startsWith('/')) cleaned = cleaned.slice(1);
            cleaned = cleaned.replace(/\/+/g, '/');
            const parts: string[] = [];
            for (const segment of cleaned.split('/')) {
                if (!segment || segment === '.') continue;
                if (segment === '..') throw new Error('Path traversal not allowed');
                parts.push(segment)
            }
            return parts.join('/')
        }
    }
}