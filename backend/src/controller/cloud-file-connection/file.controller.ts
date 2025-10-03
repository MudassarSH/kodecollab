import { Request, Response } from "express"
import fs from 'fs';
const fsp = fs.promises;
import path from "path";
import { getDirectorySize } from "../../utils/getDirectorySize";
import prismaDb from "../../lib/prismaDb";
import { getStorage } from "./r2/storage-types";
import { buildFileKey, buildProjectPrefix, sanitizeRelativePaths } from "./r2/utils/fileKeyHelper";
import { FileSystemNode } from "../../utils/FileTypes";

const storage = getStorage();
const MAX_QUOTA = 100 * 1024 * 1024; // 100MB, adjust to your size;
const storageMode = process.env.STORAGE_MODE;

export const createFile = async (req: Request, res: Response): Promise<any> => {
    const { filename, extension, content, parentPath, projectId } = req.body;
    // const storage = getStorage();
    const userId = req.userId;

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized" })
    }

    if (!filename || content === undefined || !projectId) {
        return res.status(400).json({ error: 'Missing required fields: filename, extension, content, Project ID' });
    }

    try {
        const isFolder = !extension || extension === '';

        if (!filename || typeof filename !== 'string') {
            return res.status(400).json({ success: false, message: 'filename (string) required' });
        }

        const rawRelPath = parentPath ? `${parentPath}/${filename}${isFolder ? '' : '.' + extension}` : `${filename}${isFolder ? '' : '.' + extension}`;

        const relativePath = sanitizeRelativePaths(rawRelPath)

        if (isFolder) {
            const fKey = buildFileKey(userId, projectId, relativePath);
            await storage.writeFile(fKey, '');
            return res.status(201).json({
                success: true,
                message: "Folder created successfully",
                path: relativePath,
                fKey,

            });
        }
        const fileKey = buildFileKey(userId, projectId, relativePath);

        await storage.writeFile(fileKey, content, 'text/plain; charset=utf-8');
        return res.status(201).json({
            success: true,
            message: "File created successfully",
            filePath: relativePath,
        });
    } catch (error: any) {
        console.error('[CREATE_FILE_ERROR]', error);
        return res.status(500).json({ success: false, error: "Failed to create file", details: error.message });
    }
}


export const saveBulkFiles = async (req: Request, res: Response): Promise<any> => {
    const { projectId, files } = req.body;
    const userId = req.userId;
    if (!Array.isArray(files) || files.length === 0) {
        return res.status(404).json({
            success: false,
            message: "No files provided for save"
        })
    }
    if (!projectId) {
        return res.status(400).json({
            success: false,
            message: "No project Id provided"
        })
    }
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
    }

    const project = await prismaDb.project.findFirst({
        where: {
            id: projectId,
            ownerId: userId
        }
    });

    if (!project) {
        return res.status(404).json({
            success: false,
            message: "Project not found",
        })
    }

    console.log("Project name after project is: ", project?.name);
    try {
        const projectPrefix = buildProjectPrefix(userId, project.id);
        const [currentProjectSize, totalNewSize] = await Promise.all([
            getProjectSize(projectPrefix),
            Promise.resolve(calculateTreeSize(files))
        ]);
        if (currentProjectSize + totalNewSize > MAX_QUOTA) {
            return res.status(413).json({
                success: false,
                message: "QUOTA EXCEEDED! No space left",
                currentSize: currentProjectSize,
                newSize: totalNewSize,
                maxQuota: MAX_QUOTA
            });
        }

        const savedFiles = await saveTreeRecursively(files, userId, project.id);
        return res.status(200).json({
            success: true,
            message: "Session saved successfully to the cloud",
            savedFiles: savedFiles
        })
    } catch (error: any) {
        console.error("Error saving bulk files:", error);
        return res.status(500).json({
            success: false,
            error: "Failed to create files",
            details: error.message
        });
    }
}



async function saveTreeRecursively(nodes: FileSystemNode[], userId: string, projectId: string, currentPath: string = ''): Promise<number> {
    let saveCount = 0
    for (const node of nodes) {
        const relativePath = currentPath ? `${currentPath}/${node.name}` : node.name;
        const sanitizePath = sanitizeRelativePaths(relativePath);
        // const fullPath = path.join(currentPath, node.name);

        if (node.isFolder) {
            const sentinelPath = `${sanitizePath}/.keep`;
            const sentinelKey = buildFileKey(userId, projectId, sentinelPath);
            try {
                await storage.writeFile(sentinelKey, '', 'Folder');
            } catch (error) {
                console.error(`Error creating folder sentinel ${sentinelPath}:`, error);
            }

            if (node.children && node.children.length > 0) {
                const childrenSaved = await saveTreeRecursively(node.children, userId, projectId, sanitizePath);
                saveCount += childrenSaved
            }
        } else {
            const content = node.content || '';
            const fileKey = buildFileKey(userId, projectId, sanitizePath);
            try {
                await storage.writeFile(fileKey, content, "text/plain; chatset=utf-8");
                saveCount++;
            } catch (error) {
                console.error(`Error saving file ${sanitizePath}:`, error);
            }
        }
    }
    return saveCount;
}

async function getProjectSize(projectPrefix: string): Promise<number> {
    try {
        const { keys } = await storage.listPrefixes(projectPrefix);
        let totalSize = 0;

        if (storageMode === 'r2') {
            const sizePromises = keys.map(async (key) => {
                try {
                    const result = await storage.readFile(key, { returnMeta: true });
                    if (typeof result === 'string') return;
                    if (result.text) {
                        return Buffer.byteLength(result.text, 'utf-8');
                    }
                    return 0
                } catch (error) {
                    return 0
                }
            });
            const sizes = await Promise.all(sizePromises);
            totalSize = sizes.reduce((sum, size) => sum! + size!, 0) as number
        }
        return totalSize;
    } catch (error) {
        console.error('Error calculating project size:', error);
        return 0;
    }
}

function calculateTreeSize(nodes: any[]): number {
    let totalSize = 0;
    try {
        for (const node of nodes) {
            if (node.isFolder && node.children) {
                totalSize += calculateTreeSize(node.children);
            } else if (!node.isFolder && node.content) {
                totalSize += Buffer.byteLength(node.content, 'utf-8')
            }
        }
        return totalSize;
    } catch (error) {
        console.error("Getting error on bulk size of saving project")
        throw (error)
    }
}

export const deleteFile = async (req: Request, res: Response): Promise<any> => {
    const storage = getStorage();
    const userId = req.userId;
    const { fileName, extension, projectId, parentPath } = req.body;

    if (!fileName || !projectId) {
        return res.status(404).json({ message: "All field are required. File Name and projectId is required" })
    }

    const isFolder = !extension || extension === '';

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized" })
    }

    const relPath = parentPath ? `${parentPath}/${fileName}${isFolder ? '' : '.' + extension}` : `${fileName}${isFolder ? '' : "." + extension}`;

    const relativePath = sanitizeRelativePaths(relPath);
    const fileKey = buildFileKey(userId, projectId, relativePath);


    // Security: Ensure the file is within the user's directory

    // Check if the file exists
    console.log(await storage.readFile(fileKey).then(() => console.log('Data is: ', storage.readFile(fileKey))).catch(() => false));

    // Delete the file
    try {
        await storage.deleteFile(fileKey);
        return res.status(200).json({
            success: true,
            message: "File deleted successfully",
            filePath: relativePath
        })
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            return res.status(404).json({ error: 'Path not found' });
        }
        return res.status(500).json({ error: 'Error deleting', details: err.message });
    }
}

export const renameFile = async (req: Request, res: Response): Promise<any> => {
    const { oldPath, newPath, projectId, parentPath } = req.body;
    const storage = getStorage();
    if (!oldPath || !newPath || !projectId) {
        res.status(404).json({ message: "Both old path and new path are required" });
    }

    const user = req.userId;
    const baseDir = path.join(process.cwd(), 'files', user as string, projectId, parentPath || '');
    const absOldPath = path.join(baseDir, oldPath);
    const absNewPath = path.join(baseDir, newPath);

    if (!absOldPath.startsWith(baseDir) || !absNewPath.startsWith(baseDir)) {
        return res.status(401).json({ error: "Invalid Path/s" })
    }
    try {
        await fsp.rename(absOldPath, absNewPath);
        res.status(201).json({ success: true, message: "renamed successfully" })
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            return res.status(404).json({ error: 'Source path not found' });
        }
        return res.status(500).json({ error: 'Error renaming', details: err.message });
    }
}