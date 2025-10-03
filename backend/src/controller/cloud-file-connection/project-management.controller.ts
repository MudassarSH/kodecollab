import { Request, Response } from "express"
import prismaDb from "../../lib/prismaDb"
import fs from 'fs'
import path from "path"

export const createProject = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId
    const { name, description, projectLanguage } = req.body;

    if (!name || !projectLanguage) {
        return res.status(400).json({
            message: "All fields are field is required"
        })
    }

    // Optional: validate project name (no slashes, etc)
    if (!/^[a-zA-Z0-9-_ ]+$/.test(name)) {
        return res.status(400).json({ error: "Invalid project name" });
    }

    const projectExist = await prismaDb.project.findFirst({
        where: {
            ownerId: userId,
            name
        }
    })

    if (projectExist) {
        return res.status(409).json({ error: "Project already exists" });
    }

    try {
        const project = await prismaDb.project.create({
            data: {
                name,
                ownerId: userId as string,
                projectLanguage: projectLanguage,
                description: description || '',
            }
        })

        const dirPath = path.join(process.cwd(), 'files', userId as string, project.id);
        console.log("Project is:", project)
        console.log("Dir is: ", dirPath)
        fs.mkdirSync(dirPath, { recursive: true });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        })
    } catch (error: any) {
        return res.status(500).json({ error: "CREATE_PROJECT. Failed to create project", details: error.message });
    }
}

export const listProjects = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;

    try {

        const projects = await prismaDb.project.findMany({
            where: {
                ownerId: userId
            }
        });

        return res.status(200).json({
            success: true,
            projects
        })
    } catch (error: any) {
        return res.status(500).json({ error: "GET_PROJECTS. Failed to fetch projects", details: error.message });
    }
}

export const deleteProject = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    const { projectId } = req.params;

    if (!projectId) {
        res.status(400).json({
            message: "No Project found or incorrect project id"
        })
    }

    try {

        const checkProject = await prismaDb.project.findFirst({
            where: {
                id: projectId,
                ownerId: userId
            }
        })

        if (!checkProject) {
            return res.status(400).json({
                message: "Project not found"
            })
        }

        const deleteProject = await prismaDb.project.delete({
            where: {
                id: projectId,
                ownerId: userId,
            }
        })

        //Remove the project directory from the folder...
        const dirPath = path.join(process.cwd(), 'files', userId as string, checkProject.name);
        if (fs.existsSync(dirPath)) {
            fs.rmSync(dirPath, { recursive: true, force: true });
        }

        return res.status(200).json({
            success: true,
            message: "Project Deleted successfully and removed from the storage permanantely,,,",
            deleteProject,
        })

    } catch (error: any) {
        return res.status(500).json({ error: "PROJECT_DELETE. Failed to fetch projects", details: error.message });
    }
}

export const updateProject = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    const {projectId} = req.params;
    const { name, description } = req.body;

    if (!name) {
        return res.status(400).json({
            message: "Name field is required."
        })
    }

    if (!projectId) {
        return res.status(400).json({
            message: "Project id is required."
        })
    }

    try {

        const findProject = await prismaDb.project.findFirst({
            where: {
                ownerId: userId,
                id: projectId,
            }
        })

        if (!findProject) {
            return res.status(404).json({
                success: false,
                message: "No Project found with this name..."
            })
        }

        const updateProject = await prismaDb.project.update({
            where: {
                id: projectId,
                ownerId: userId
            },
            data: {
                name: name,
                description: description || '',
            }
        })

        if(name !== findProject.name){
            const oldPath = path.join(process.cwd(), 'files', userId as string, findProject.name);
            const newPath = path.join(process.cwd(), 'files', userId as string, name);
            if(fs.existsSync(oldPath)){
                fs.renameSync(oldPath, newPath)
            }
        }

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            updateProject
        })
    } catch (error: any) {
        return res.status(500).json({ error: "PROJECT_UPDATE. Failed to fetch projects", details: error.message });
    }
}