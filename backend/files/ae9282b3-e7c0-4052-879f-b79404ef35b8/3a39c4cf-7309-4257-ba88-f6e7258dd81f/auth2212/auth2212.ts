import { Request, Response } from "express"
import fs from 'fs';
const fsp = fs.promises;
import path from "path";

export const createFile = async (req: Request, res: Response): Promise<any> => {
    const { filename, extension, content } = req.body;

    console.log("Req.Body is: ", req.body)

    if (!filename || !extension || content === undefined) {
        return res.status(400).json({ error: 'Missing required fields: filename, extension, content' });
    }

    try {
        const user = req.userId;
        console.log("User Id: ", user)
        const dirPath = path.join('./files', user as string);

        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }

        const filePath = path.join(dirPath, `${filename}.${extension}`);
        fs.writeFile(filePath, content, "utf-8", (err) => {
            if (err) {
                return res.status(500).json({ error: "Failed to create file", details: err.message });
            }
            return res.status(201).json({ message: "File created successfully", filePath });
        });
    } catch (error: any) {
        return res.status(500).json({ error: "Failed to create file", details: error.message });
    }
}

export const deleteFile = async (req: Request, res: Response): Promise<any> => {
    const { targetPath } = req.body;

    if (!targetPath) {
        res.status(404).json({ message: "File Name or Folder is required" })
    }
    const baseDir = path.join('./files');
    const absolutePath = path.resolve(baseDir, targetPath);

    if (!absolutePath.startsWith(path.resolve(baseDir))) {
        return res.status(400).json({
            error: "Invalid Path"
        })
    }
    try {
        console.log("File path is: ", absolutePath);
        const stat = await fsp.stat(absolutePath);

        if (stat.isFile()) {
            await fsp.unlink(absolutePath);
            return res.status(201).json({ success: true, message: "File deleted!" })
        } else if (stat.isDirectory()) {
            await fsp.rm(absolutePath, { recursive: true });
            return res.status(201).json({ success: true, message: "Folder deleted successfully" })
        } else {
            return res.status(400).json({ message: "No file or directory found" })
        }
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            return res.status(404).json({ error: 'Path not found' });
        }
        return res.status(500).json({ error: 'Error deleting', details: err.message });
    }
}

export const renameFile = async (req: Request, res: Response): Promise<any> => {
    const { oldPath, newPath } = req.body;

    if (!oldPath || !newPath) {
        res.status(404).json({ message: "Both old path and new path are required" });
    }

    const baseDir = path.join('./files');
    const absOldPath = path.join('./files', oldPath);
    const absNewPath = path.join('./files', newPath);

    if(!absOldPath.startsWith(baseDir) || !absNewPath.startsWith(baseDir)){
        return res.status(401).json({error: "Invalid Path/s"})
    }
    try {
        await fsp.rename(absOldPath, absNewPath);
        res.status(201).json({success: true, message: "renamed successfully"})
    } catch (err: any) {
        if (err.code === 'ENOENT') {
            return res.status(404).json({ error: 'Source path not found' });
        }
        return res.status(500).json({ error: 'Error renaming', details: err.message });
    }
}