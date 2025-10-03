import path from 'path';
import fs from 'fs'
import { Request, Response } from 'express';
import prismaDb from '../../lib/prismaDb';
import { getStorage } from './r2/storage-types';
import { buildFileKey, buildProjectPrefix, ensureTrailingSlash, isSentinel, sanitizeRelativePaths } from './r2/utils/fileKeyHelper';

interface FileNode {
    name: string;
    path: string;
    type: 'file';
    extension?: string;
}
interface FolderNode {
    name: string;
    path: string;
    type: 'folder';
    // children?: Map<string, Node>;
    children?: Node[];
}

type Node = FileNode | FolderNode;

async function collectAllRecursive(storage: { listPrefixes: (prefix: string) => Promise<{ keys: string[], commonPrefixes: string[] }> }, prefix: string, accumulator: { files: string[], dirs: Set<string> }) {
    // const r2storage = getStorage();
    console.log('[collectAllRecursive] prefix=', prefix);
    const { keys, commonPrefixes } = await storage.listPrefixes(prefix);
    for (const k of keys) {
        accumulator.files.push(k);
    }

    for (const d of commonPrefixes) {
        accumulator.dirs.add(d);
        await collectAllRecursive(storage, d, accumulator);
    }
}

function sortNodes(a: Node, b: Node): number {
    if (a.type !== b.type) {
        return a.type === 'folder' ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
}

function buildTree(relativeFiles: string[], relativeDirs: string[]): Node[] {
    const normalDirSet = new Set<string>(
        relativeDirs.filter(Boolean).map(d => d.replace(/^\/+/, '')).map(d => ensureTrailingSlash(d)),
    );
    for (const dir of Array.from(normalDirSet)) {
        const parts = dir.split('/').filter(Boolean);
        let accum = '';
        for (let i = 0; i < parts.length; i++) {
            accum += parts[i] + '/';
            normalDirSet.add(accum);
        }
    }

    const dirMap = new Map<string, FolderNode>();

    const getDir = (dirPath: string): FolderNode => {
        if (!dirMap.has(dirPath)) {
            const name = dirPath === '' ? '' : dirPath.replace(/\/+$/, '').split('/').pop()!;
            dirMap.set(dirPath, {
                name,
                type: 'folder',
                path: dirPath,
                children: []
            });
        }
        return dirMap.get(dirPath)!;
    };

    getDir('');

    for (const d of normalDirSet) {
        const noSlash = d.replace(/\/$/, '');
        getDir(noSlash);
    }

    for (const [dirPath, dirNode] of dirMap) {
        if (dirPath === '') continue;
        const parentPath = dirPath.includes('/') ? dirPath.slice(0, dirPath.lastIndexOf('/')) : '';
        const parent = getDir(parentPath);
        parent.children?.push(dirNode);
    };

    for (const file of relativeFiles) {
        if (!file) continue;
        if (isSentinel(file)) continue;
        const clean = file.replace(/^\/+/, '');
        if (!clean) continue;
        const parentPath = clean.includes('/') ? clean.slice(0, clean.lastIndexOf('/')) : '';
        const name = clean.includes('/') ? clean.substring(clean.lastIndexOf('/') + 1) : clean;
        if (!name) continue;

        const fileNode: FileNode = {
            name,
            type: 'file',
            path: clean,
            extension: name.includes('.') ? name.split('.').pop() : undefined
        }
        const parentDir = getDir(parentPath);
        parentDir.children!.push(fileNode)
    };

    function sorRec(nodes: Node[]) {
        nodes.sort((a, b) => {
            if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
            return a.name.localeCompare(b.name);
        })
        for (const n of nodes) {
            if (n.type === 'folder') sorRec(n.children!);
        }
    }
    const root = getDir('');
    sorRec(root.children!);
    return root.children!
    // return Array.from(root.children!.values()).sort(sortNodes)
}


export const listProjectFiles = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    const { projectId } = req.params;


    if (!projectId) {
        return res.status(404).json({
            success: false,
            message: "Project not selected, please select the Project"
        })
    }
    try {
        const findProject = await prismaDb.project.findFirst({
            where: {
                id: projectId,
            },
            include: {
                chatRoom: {
                    select: {
                        id: true,
                        ownerId: true,
                        participants: {
                            select: {
                                id: true,
                            }
                        }
                    }
                }
            }
        });

        if (!findProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            })
        }


        const isOwner = findProject.ownerId === userId;
        const isRoomOwner = findProject.chatRoom?.ownerId === userId;
        const isParticipant = findProject.chatRoom?.participants.some(p => p.id === userId) || false;
        if (!(isOwner || isRoomOwner || isParticipant)) {
            return res.status(403).json({ success: false, code: 'FORBIDDEN', message: 'Not authorized to view this project' });
        }
        const storage = getStorage();
        const projectPrefixBase = buildProjectPrefix(findProject.ownerId, findProject.id);
        const prefix = ensureTrailingSlash(projectPrefixBase);
        const accumulator = { files: [] as string[], dirs: new Set<string>() };
        try {
            await collectAllRecursive(storage, prefix, accumulator);
        } catch (e: any) {
            if (e.code === 'NoSuchKey' || e.status === 404) {
                return res.json({
                    success: true,
                    tree: [],
                    projectName: findProject.name,
                    projectLanguage: findProject.projectLanguage
                });
            }
            throw e;
        }
        const relativeFiles = accumulator.files.map(k => k.startsWith(prefix) ? k.slice(prefix.length) : k).filter(k => k.length > 0);

        const relativeDirs = Array.from(accumulator.dirs).map(d => d.startsWith(prefix) ? d.slice(prefix.length) : d).filter(d => d.length > 0);

        const tree = buildTree(relativeFiles, relativeDirs);
        // const tree = await readDirRecursive(dirPath);
        res.json({
            success: true,
            tree: tree,
            projectName: findProject.name,
            projectLanguage: findProject.projectLanguage,
        })
    } catch (error: any) {
        console.error('[LIST_PROJECT_FILES_ERROR]', error);
        res.status(500).json({
            success: false,
            error: 'Failed to read project files',
            details: error.message
        });
    }
}

export const getFileContent = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    const { projectId } = req.params;
    const { filePath } = req.query;
    console.log("File path in query:", filePath);
    const storage = getStorage();

    if (!projectId) {
        return res.status(400).json({
            success: false,
            message: "Project ID are required."
        });
    }
    if (!filePath) {
        return res.status(400).json({
            success: false,
            message: "filePath are required."
        });
    }
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }

    const decodeUri = decodeURIComponent(filePath as string);
    let relativePath: string;
    try {
        relativePath = sanitizeRelativePaths(decodeUri);
    } catch (e: any) {
        return res.status(400).json({ success: false, message: e.message || 'Invalid file path.' });
    }
    // // Ensure filename is a string
    // if (typeof filePath !== 'string') {
    //     return res.status(400).json({
    //         success: false,
    //         message: "Invalid filename provided."
    //     });
    // }

    try {
        const project = await prismaDb.project.findFirst({
            where: {
                id: projectId,
                OR: [
                    { ownerId: userId },
                    {
                        chatRoom: {
                            participants: {
                                some: {
                                    id: userId
                                }
                            }
                        }
                    }

                ]
            }
        })
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found or does not exist"
            })
        }
        // await storage.readFile(filePath);
        // Path of the project
        // const relativePath = sanitizeRelativePaths(filePath);
        const filekey = buildFileKey(userId, projectId, relativePath);
        // const projectBaseDir = path.join(process.cwd(), 'files', project.ownerId as string, project?.id as string);

        // Path of the file inside the project
        // const fullPath = path.normalize(path.join(projectBaseDir, filePath));

        // prevent directory traversal and make sure that user is in the project directory
        // if (!relativePath.startsWith(projectBaseDir)) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid Path directory"
        //     })
        // }

        // Checks if file exists
        // if (!fs.existsSync(relativePath)) {
        //     return res.status(404).json({
        //         success: false,
        //         message: "File not found",
        //     })
        // }

        const fileContent = await storage.readFile(filekey, { returnMeta: true });
        // // Decide how to return: JSON wrapper (editor use) vs raw file
        // const wantsRaw =
        //   req.query.raw === '1' ||
        //   req.headers.accept === result.contentType ||
        //   req.query.download === '1';

        // if (wantsRaw) {
        //   // Download vs inline
        //   if (req.query.download === '1') {
        //     const baseName = relativePath.split('/').pop()!;
        //     res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(baseName)}"`);
        //   }
        //   res.setHeader('Content-Type', result.contentType);
        //   if (result.etag) res.setHeader('ETag', result.etag.replace(/"/g, ''));
        //   if (result.lastModified) res.setHeader('Last-Modified', new Date(result.lastModified).toUTCString());
        //   return res.status(200).send(result.text);
        // }

        if (fileContent ===  null || typeof fileContent === 'string') {
            return res.status(404).json({
                success: false,
                message: "File not found",
                path: relativePath,
                fileKey: filekey
            })
        }
        return res.status(200).json({
            success: true,
            content: fileContent.text,
            contentType: fileContent.contentType,
            lastModified: fileContent.lastModified,
            etag: fileContent.etag,
            filePath: filePath,
            fileKey: filekey
        })
    } catch (error: any) {
        console.error("Error fetching file content:", error);
        res.status(500).json({
            success: false,
            error: 'Failed to read file content',
            details: error.message
        });
    }
}