import prismaDb from "../lib/prismaDb";
import { Request, Response } from "express";

export const createRoom = async (req: Request, res: Response) => {
    const { name, projectId } = req.body;
    const userId = req.userId;
    if (!name) {
        res.status(404).json({
            success: false,
            message: "Room name is required"
        })
        return
    }
    if (!userId) {
        res.status(401).json({
            success: false,
            message: 'Unauthorized'
        })
        return
    }
    try {
        const randomCode = Math.floor(100000 + Math.random() * 900000);
        console.log("Room Code is: ", randomCode)
        const toString = randomCode.toString();

        let room;
        if (!projectId || projectId === '') {
            room = await prismaDb.room.create({
                data: {
                    name: name,
                    ownerId: userId,
                    roomCode: toString
                }
            })
        } else {
            room = await prismaDb.room.create({
                data: {
                    name: name,
                    ownerId: userId,
                    roomCode: toString,
                    project: {
                        connect: {
                            id: projectId
                        }
                    }
                }
            })
        }


        res.status(200).json({
            success: true,
            message: "Room created successfully",
            room: room
        })
        return
    } catch (error) {
        console.error("Get the room creation error");
        res.status(500).json({
            success: false,
            message: `ROOM_CREATE_ERROR. GET SERVER ERROR ${error}`
        })
    }
}
export const getRoom = async (req: Request, res: Response) => {
    const { roomId } = req.params;

    if (!roomId) {
        res.status(400).json({
            success: false,
            message: "Room Id is required"
        })
        return
    }

    try {
        const getRoom = await prismaDb.room.findFirst({
            where: {
                id: roomId
            },
            include: {
                project: true
            }
        });

        if (!getRoom) {
            res.status(404).json({
                success: false,
                message: "Room not found"
            })
            return;
        }


        res.status(200).json({
            success: true,
            message: "Room Fetched Successfully",
            room: getRoom
        })
        return
    } catch (error) {
        console.error("Get the room fetch error");
        res.status(500).json({
            success: false,
            message: `SINGLE_ROOM_GET_ERROR. GET SERVER ERROR ${error}`
        })
    }
}
export const getRoomByCode = async (req: Request, res: Response) => {
    const { roomCode } = req.params;

    if (!roomCode) {
        res.status(400).json({
            success: false,
            message: "Room Code is required"
        })
        return
    }

    try {

        const getRoom = await prismaDb.room.findFirst({
            where: {
                roomCode: roomCode
            }
        });

        res.status(200).json({
            success: true,
            message: "Room Fetched Successfully",
            room: getRoom
        })
        return
    } catch (error) {
        console.error("Get the room fetch error");
        res.status(500).json({
            success: false,
            message: `SINGLE_ROOM_GET_ERROR. GET SERVER ERROR ${error}`
        })
    }
}
export const getAllRoom = async (req: Request, res: Response) => {
    const userId = req.userId;
    console.log("UserId is: ", req.userId)
    if (!userId) {
        res.status(401).json({
            success: false,
            message: "Unauthorized!"
        });
        return
    }

    try {



        const getAllRooms = await prismaDb.room.findMany({
            where: {
                ownerId: userId
            }
        })

        if (getAllRooms.length === 0) {
            res.status(200).json({
                success: true,
                message: "No rooms created yet!"
            })
        }

        res.status(200).json({
            success: true,
            message: "Rooms fetched Successfully",
            rooms: getAllRooms
        })
        return
    } catch (error) {
        console.error("Get the all room fetch error");
        res.status(500).json({
            success: false,
            message: `ROOM_FETCH_ERROR. GET SERVER ERROR ${error}`
        })
    }
}
export const updateRoom = async (req: Request, res: Response) => {
    const { name } = req.body;
    const { roomId } = req.params
    const userId = req.userId;
    if (!name || !roomId) {
        res.status(400).json({
            success: false,
            message: "All fields are required for updation!"
        })
        return
    }

    if (!userId) {
        res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
        return
    }

    try {
        const updateRoom = await prismaDb.room.update({
            where: {
                ownerId: userId,
                id: roomId
            },
            data: {
                name: name
            }
        })

        res.status(200).json({
            success: true,
            message: "Room updated successfully",
            updatedRoom: updateRoom
        })
        return
    } catch (error) {
        console.error("Get error during room updation");
        res.status(500).json({
            success: false,
            message: `ROOM_UPDATE_ERROR. GET SERVER ERROR ${error}`
        })
    }
}
export const deleteRoom = async (req: Request, res: Response) => {
    const { roomId } = req.params;
    const userId = req.userId;

    if (!roomId) {
        res.status(400).json({
            success: false,
            message: "Room Id is required"
        })
        return
    }

    if (!userId) {
        res.status(401).json({
            success: false,
            message: "Unauthorized"
        })
        return
    }

    try {

        const checkRoomOwner = await prismaDb.room.findFirst({
            where: {
                id: roomId
            }
        });
        if (checkRoomOwner?.ownerId !== userId) {
            res.status(401).json({
                success: false,
                message: "You are unauthorized to delete this room cuz you didn't create it."
            })
            return
        }

        await prismaDb.room.delete({
            where: {
                id: roomId,
                ownerId: userId
            }
        });

        res.status(200).json({
            success: true,
            message: 'Room deleted successfully'
        })
        return
    } catch (error) {
        console.error("Get error during room deletion");
        res.status(500).json({
            success: false,
            message: `ROOM_DELETE_ERROR. GET SERVER ERROR ${error}`
        })
    }
}