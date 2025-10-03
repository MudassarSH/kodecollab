import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

declare global {
    namespace Express {
        interface Request {
            userId?: string
        }
    }
}

export interface CustomJwtPayload extends JwtPayload {
    userId?: string;
    username?: string;
    name?: string;
}

// Extend Request to include userId
interface AuthenticatedRequest extends Request {
    userId?: string;
    username?: string;
    name?: string;
}

export const middleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // console.log("Cookies is: ", req.cookies)
    const token = req.cookies?.token;
    if (!token) {
        res.status(401).json({ message: "Unauthorized" })
        return;
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET as string) as CustomJwtPayload;
        if (!decode) {
            res.status(401).json({ message: "Unauthorized.D" })
            return;
        }
        req.userId = decode?.userId
        req.username = decode.username;
        req.name = decode.name;
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid token" })
        return;
    }
}