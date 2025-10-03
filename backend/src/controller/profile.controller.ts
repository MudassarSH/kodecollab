import { Request, Response } from "express";
import prismaDb from "../lib/prismaDb";

export const getProfile = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
    }

    try {


        const getProfile = await prismaDb.user.findFirst({
            where: {
                id: userId
            },
            select: {
                name: true,
                email: true
            }
        })

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            getProfile
        })
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: "GET_PROFILE_ERROR. Error retrieving profile",
            error: error.message,
        });
    }
}

export const updateProfile = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;
    const { name } = req.body;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
    }

    if (!name) {
        return res.status(404).json({
            success: false,
            message: "Name is required"
        })
    }
    try {
        const updateProfile = await prismaDb.user.update({
            where: {
                id: userId
            },
            data: {
                name: name
            }
        })

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            profile: updateProfile,
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: "Error updating profile",
            error: error.message,
        });
    }
}
export const deleteProfile = async (req: Request, res: Response): Promise<any> => {
    const userId = req.userId;

    if (!userId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
    }

    try {
        const checkProfile = await prismaDb.user.findFirst({
            where: {
                id: userId
            }
        })

        if(!checkProfile){
            return res.status(404).json({
                success: false,
                message: "Profile not found"
            })
        }

        await prismaDb.user.delete({
            where:{
                id: userId
            }
        })

        return res.status(200).json({
            success: true,
            message: "Profile deleted successfully",
        });
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: "Error while deleting the profile",
            error: error.message,
        });
    }
}