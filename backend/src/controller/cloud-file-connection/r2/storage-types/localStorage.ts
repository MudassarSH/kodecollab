import path from "path";
import { promises as fs } from 'fs';
import { Storage } from "./storage";

export class LocalStorage implements Storage {
    constructor(
        private baseDir: string
    ) { }

    private abs(key: string) {
        return path.join(this.baseDir, key)
    }

    async readFile(key: string): Promise<string> {
        const filePath = this.abs(key);
        try {
            const data = await fs.readFile(filePath, 'utf-8')
            return data
        } catch (e: any) {
            if (e.code === 'ENOENT') return '';
            throw e
        }
    }

    async writeFile(key: string, data: string | Buffer, _contentType?: string): Promise<void> {
        const filePath = this.abs(key);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        const tmp = filePath + '.tmp';
        await fs.writeFile(tmp, data);
        await fs.rename(tmp, filePath);
    }

    async deleteFile(key: string): Promise<void> {
        const filePath = this.abs(key);
        try {
            await fs.unlink(filePath)
        } catch (e: any) {
            if (e.code === 'ENOENT') return;
            throw e
        }
    }

    async listPrefixes(prefix: string): Promise<{ keys: string[], commonPrefixes: string[] }> {
        const basePath = this.abs(prefix);
        const keys: string[] = [];
        const commonPrefixes = new Set<string>();

        async function walk(dir: string) {
            let entries: string[];
            try {
                entries = await fs.readdir(dir)
            } catch (e: any) {
                if (e.code === 'ENOENT') return null;
                throw e
            }

            for (const entry of entries) {
                const full = path.join(dir, entry);
                const rel = path.relative(basePath, full);
                const stat = await fs.stat(full);
                if (stat.isDirectory()) {
                    commonPrefixes.add(
                        prefix + rel.replace(/\\/g, '/') + '/'
                    );
                    await walk(full)
                } else {
                    keys.push(prefix + rel.replace(/\\/g, '/'));
                }
            }
        }

        await walk(basePath);
        return {
            keys,
            commonPrefixes: Array.from(commonPrefixes)
        }
    }

    async copyObject(sourceKey: string, destKey: string): Promise<void> {
        const src = this.abs(sourceKey);
        const dst = this.abs(destKey);
        await fs.mkdir(path.dirname(dst), { recursive: true });
        const data = await fs.readFile(src);
        await fs.writeFile(dst + '.tmp', data);
        await fs.rename(dst + '.tmp', dst)
    }
}