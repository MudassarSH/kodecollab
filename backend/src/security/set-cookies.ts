import { Response } from "express";
import jwt from "jsonwebtoken";

export const generateAndSetCookies = (res: Response, userId: string, username:string, name:string) => {

    const JWT_SECRET = process.env.JWT_SECRET as string

    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET environment variable is not set');
    }
    
    const token = jwt.sign({ userId, username, name }, JWT_SECRET as string, {
        expiresIn: '7d'
    });
    
    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
        
    });
    return { token }
}
// //Old way will not work any more in the browsers


// res.cookie('token', token, {
    //     httpOnly: true,
    // secure: process.env.NODE_ENV === 'production',
        //     sameSite: 'none',
        //     maxAge: 7 * 24 * 60 * 60 * 1000,
        //     partitioned: true,
    
        // })
        // return token