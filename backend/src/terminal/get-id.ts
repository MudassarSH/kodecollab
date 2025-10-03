import { Request, Response } from "express"


export const getId = (req:Request, res:Response):any=>{
    const userId = req.userId;

    if (!userId) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    return res.status(200).json({ userId });
}