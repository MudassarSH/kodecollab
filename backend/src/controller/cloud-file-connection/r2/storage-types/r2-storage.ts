import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, CopyObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { Storage } from './storage';

export class R2Storage implements Storage {
    constructor(
        private client: S3Client,
        private bucket: string
    ) { }

    async readFile(key: string, opts?: { returnMeta?: boolean, asStream?: boolean }): Promise<{ text?: string, stream?: any, contentType?: string, lastModified?: Date, etag?: string } | string> {
        try {
            const resp = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
            if (opts?.asStream) {
                return {
                    stream: resp.Body,
                    contentType: resp.ContentType,
                    lastModified: resp.LastModified,
                    etag: resp.ETag,
                }
            }
            const text = await resp.Body!.transformToString();
            if (opts?.returnMeta) {
                return {
                    text: text,
                    contentType: resp.ContentType,
                    lastModified: resp.LastModified,
                    etag: resp.ETag,
                }
            }
            return text;
        } catch (e: any) {
            if (e.$metadata?.httpStatusCode === 404) return '';
            throw e;
        }
    }

    async writeFile(key: string, data: string | Buffer, contentType = 'text/plain; charset=utf-8') {
        await this.client.send(new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
            Body: data,
            ContentType: contentType
        }))
    }

    async deleteFile(key: string) {
        await this.client.send(new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key
        }))
    }

    async copyObject(sourceKey: string, destKey: string) {
        await this.client.send(new CopyObjectCommand({
            Bucket: this.bucket,
            Key: destKey,
            CopySource: `${this.bucket}/${sourceKey}`,
        }))
    }

    async listPrefixes(prefix: string) {
        try {

            const keys: string[] = [];
            const commonPrefixes: string[] = [];
            let ContinuationToken: string | undefined;
            do {
                console.log('[listPrefixes] bucket=%s prefix="%s"', this.bucket, prefix);
                const resp = await this.client.send(new ListObjectsV2Command({
                    Bucket: this.bucket,
                    Prefix: prefix,
                    Delimiter: '/',
                    ContinuationToken,

                }));
                (resp.Contents || []).forEach(p => { if (p.Key && p.Key !== prefix) keys.push(p.Key) });
                (resp.CommonPrefixes || []).forEach(p => { if (p.Prefix) commonPrefixes.push(p.Prefix) });
                ContinuationToken = resp.IsTruncated ? resp.NextContinuationToken : undefined;
            } while (ContinuationToken)

            return { keys, commonPrefixes }
        } catch (e: any) {
            if (e?.$metadata?.httpStatusCode === 404 || e?.code === 'NoSuchKey') {
                return { keys: [], commonPrefixes: [] };
            }
            throw e;
        }
    }

}