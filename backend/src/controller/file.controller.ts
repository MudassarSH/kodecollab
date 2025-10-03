import { Request, Response } from "express"
import fs from 'fs';
const fsp = fs.promises;
import path from "path";
import { getDirectorySize } from "../utils/getDirectorySize";
import prismaDb from "../lib/prismaDb";

const MAX_QUOTA = 512 * 1024 * 1024; // 512MB, adjust to your size;

export const createFile = async (req: Request, res: Response): Promise<any> => {
    const { filename, extension, content, parenPath, projectId } = req.body;


    if (!filename || content === undefined || !projectId) {
        return res.status(400).json({ error: 'Missing required fields: filename, extension, content, Project ID' });
    }

    try {
        const user = req.userId;
        const dirPath = path.join(process.cwd(), 'files', user as string, projectId, parenPath || '');

        if (!extension || extension === '') {
            const folderPath = path.join(dirPath, filename);
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
            }
            return res.status(201).json({
                success: true,
                message: "Folder created successfully",
                filePath: folderPath
            });
        }

        // Get current directory size
        const currentSize = await getDirectorySize(dirPath);

        //Calculate new file Size
        const contentSize = Buffer.byteLength(content, 'utf-8');

        if (currentSize + contentSize > MAX_QUOTA) {
            return res.status(400).json({
                message: "Quota exceeded. No Space left. Please upgrade by contacting admin.."
            })
        }
        const filePath = path.join(dirPath, `${filename}.${extension}`);
        fs.writeFile(filePath, content, "utf-8", (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to create file", details: err.message });
            }
            return res.status(201).json({
                success: true,
                message: "File created successfully",
                filePath
            });
        });
    } catch (error: any) {
        return res.status(500).json({ error: "Failed to create file", details: error.message });
    }
}

export const createFolder = async (req: Request, res: Response) => {
    const userId = req.userId;
    const { folderName, parentPath, projectId } = req.body;

    if (!folderName || projectId) {
        return res.status(400).json({
            success: false,
            message: "Folder name and project name is required.."
        })
    }

    const dirPath = path.join(process.cwd(), 'files', userId as string, projectId, parentPath || '', folderName);

    try {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        return res.status(200).json({
            success: true,
            message: "Folder created successfully",
            dirPath
        })
    } catch (error: any) {
        return res.status(500).json({ error: "Failed to create folder", details: error.message });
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

    const project = await prismaDb.project.findFirst({
        where: {
            id: projectId,
            ownerId: userId
        }
    })

    console.log("Project name after project is: ", project?.name);
    // Calculate total size to enforce quota before writing
    try {
        const dirPath = path.join(process.cwd(), 'files', userId as string, project?.id as string);
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        const currentDistSize = await getDirectorySize(dirPath);
        const totalNewSize = calculateTreeSize(files);
        if (currentDistSize + totalNewSize > MAX_QUOTA) {
            return res.status(400).json({
                success: false,
                message: "QUOTA EXCEEDED! No space left"
            })
        }
        await saveTreeRecursively(files, dirPath);

        return res.status(200).json({
            success: true,
            message: "Session saved successfully to the cloud",
            savedFiles: files.length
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

async function saveTreeRecursively(nodes: any[], currentPath: string = '') {
    for (const node of nodes) {
        const fullPath = path.join(currentPath, node.name);


        if (node.isFolder) {
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true })
            }

            if (node.children && node.children.length > 0) {
                await saveTreeRecursively(node.children, fullPath)
            }
        } else {
            const content = node.content || '';
            await fs.promises.writeFile(fullPath, content, 'utf-8');
        }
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
    const { fileName, extension, projectId, parentPath } = req.body;

    if (!fileName || !extension || !projectId) {
        res.status(404).json({ message: "All field are required. File Name or Folder is required" })
    }

    const user = req.userId;

    // Construct the file path
    const baseDir = path.resolve(process.cwd(), 'files', user as string, projectId, parentPath || '');
    const filePath = path.join(baseDir, `${fileName}.${extension}`);
    const absolutePath = path.resolve(filePath);


    // Security: Ensure the file is within the user's directory

    if (!absolutePath.startsWith(baseDir)) {
        return res.status(400).json({
            error: "Invalid Path"
        })
    }

    // Check if the file exists
    if (!fs.existsSync(absolutePath)) {
        return res.status(404).json({ error: "File not found" });
    }


    // Delete the file
    try {
        fs.unlink(absolutePath, (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to delete file", details: err.message });
            }
            return res.status(200).json({
                success: true,
                message: "File deleted successfully",
                filePath: absolutePath
            })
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