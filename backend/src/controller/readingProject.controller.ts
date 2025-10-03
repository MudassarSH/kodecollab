// Theses function's routes are present in the projects routes
import path from 'path';
import fs from 'fs'
import { Request, Response } from 'express';
import prismaDb from '../lib/prismaDb';

interface FileNode {
    name: string;
    type: 'file' | 'folder';
    path: string;
    children?: FileNode[];
}

async function readDirRecursive(dirPath: string, basePath: string = '', projectBaseDir: string = ''): Promise<FileNode[]> {
    const result: FileNode[] = [];

    try {
        const files = fs.readdirSync(dirPath);

        for (const file of files) {
            const fullPath = path.join(dirPath, file);
            const relativePath = basePath ? `${basePath}/${file}` : file;
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                const folderNode: FileNode = {
                    name: file,
                    type: 'folder',
                    path: relativePath,
                    children: await readDirRecursive(fullPath, relativePath, projectBaseDir)
                }
                result.push(folderNode)
            } else {
                const fileNode: FileNode = {
                    name: file,
                    type: 'file',
                    path: relativePath,
                }
                result.push(fileNode)
            }
        }
        console.log("The result of the recursive Dir is: ", result);
    } catch (error) {
        console.error(`Error reading directory ${dirPath}:`, error);
    }

    return result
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
        const dirPath = path.join(process.cwd(), 'files', findProject.ownerId as string, findProject.id);

        if (!fs.existsSync(dirPath)) {
            return res.status(404).json({
                succes: false,
                message: "Project directory not found"
            })
        }

        const tree = await readDirRecursive(dirPath);
        res.json({
            success: true,
            tree: tree,
            projectName: findProject.name,
            projectLanguage: findProject.projectLanguage,
        })
    } catch (error: any) {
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


    // Ensure filename is a string
    if (typeof filePath !== 'string') {
        return res.status(400).json({
            success: false,
            message: "Invalid filename provided."
        });
    }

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
        // Path of the project
        const projectBaseDir = path.join(process.cwd(), 'files', project.ownerId as string, project?.id as string);

        // Path of the file inside the project
        const fullPath = path.normalize(path.join(projectBaseDir, filePath));

        // prevent directory traversal and make sure that user is in the project directory
        if (!fullPath.startsWith(projectBaseDir)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Path directory"
            })
        }

        // Checks if file exists
        if (!fs.existsSync(fullPath)) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            })
        }

        // Check if it's actually a file (not a directory)
        const stat = fs.statSync(fullPath);
        if (!stat.isFile()) {
            return res.status(400).json({
                success: false,
                message: "Path is not a file"
            });
        }

        //Read the file content
        const fileContent = await fs.promises.readFile(fullPath, 'utf-8');

        return res.status(200).json({
            success: true,
            content: fileContent,
            filePath: filePath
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