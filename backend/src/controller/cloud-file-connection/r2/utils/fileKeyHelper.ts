import { createStorageContext } from "../storage-types/storage";

const ctx = createStorageContext();

export function buildFileKey(userId: string, projectId: string, relativePath: string) {
    return ctx.buildFileKey(userId, projectId, relativePath);
}

export function buildProjectPrefix(userId: string, projectId: string) {
    return ctx.buildProjectPrefix(userId, projectId)
}

export function sanitizeRelativePaths(input: string) {
    return ctx.sanitizeRelativePaths(input)
}

export function ensureTrailingSlash(input: string) {
    return input.endsWith('/') ? input : input + '/';
}

export function stripProjectPrefix(fileKey: string, projectPrefix: string) {
    return fileKey.startsWith(projectPrefix) ? fileKey.slice(projectPrefix.length) : fileKey;
}

export function isSentinel(key:string){
    return key.endsWith('/.keep') || key === '.keep';
}