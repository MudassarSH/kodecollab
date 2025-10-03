    import prismaDb from "../lib/prismaDb";
    import bcryptjs from "bcryptjs";
    import jwt, { JwtPayload } from 'jsonwebtoken';
    import { generateAndSetCookies } from "../security/set-cookies";
    import { Request, Response } from "express";
    import { generateVerficationToken } from "../configs/verification-token";
    import { sendPasswordEmail, sendVerificationEmail } from "../configs/mail.config";

    declare global {
        namespace Express {
            interface Request {
                userId?: string
            }
        }
    }

    export interface CustomJwtPayload extends JwtPayload {
        userId: string
    }

    // Later add the send email verification in register
    export const registerRoute = async (req: Request, res: Response): Promise<void> => {
        const { username, name, email, password } = req.body;
        if (!name || !username || !email || !password) {
            res.status(400).json({
                message: "Please fill all the fields"
            })
            return
        }

        const existingUser = await prismaDb.user.findUnique({
            where: {
                email: email
            }
        })
        if (existingUser) {
            res.status(400).json({
                message: "User already exists"
            })
            return;
        }

        const hashedPassword = await bcryptjs.hash(password, 10);
        const verificationToken = await generateVerficationToken(email);

        const user = await prismaDb.user.create({
            data: {
                username,
                name,
                email: email,
                password: hashedPassword,
            }
        })

        await sendVerificationEmail(user.email, verificationToken.token)

        res.status(200).json({
            success: true,
            message: "User created successfully",
            user: user
        })
    }

    export const login = async (req: Request, res: Response): Promise<void> => {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                message: "Please fill all the fields"
            })
            return
        }

        try {
            const findUser = await prismaDb.user.findUnique({
                where: {
                    email: email
                }
            })
            if (!findUser) {
                res.status(400).json({
                    message: "Server error or User does not exist."
                })
                return
            }
            const comparePassword = await bcryptjs.compare(password, findUser.password);
            if (!comparePassword) {
                res.status(400).json({
                    message: "Invalid credentials/password"
                })
                return
            }
            generateAndSetCookies(res, findUser.id, findUser.username, findUser.name);
            console.log("LOGIN SUCCESS")
            res.status(200).json({
                success: true,
                message: "User logged in successfully",
                user: findUser
            })

        } catch (error) {
            res.status(500).json({
                success: false,
                message: `LOGIN_ERROR. Internal server error: ${error}`
            })
        }
    }

    export const logout = async (req: Request, res: Response): Promise<void> => {
        try {
            res.clearCookie("token");
            console.log("LOGOUT SUCCESS");
            res.status(200).json({
                success: true,
                message: "User logged out successfully"
            })
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `LOGOUT_ERROR. Internal server error: ${error}`
            })
        }
    }

    export const emailVerify = async (req: Request, res: Response): Promise<void> => {
        const { code } = req.body;
        const stringCode = code.toString();
        if (!code) {
            res.status(400).json({
                message: "Please fill all the fields"
            })
            return
        }


        const userToken = await prismaDb.verificationToken.findFirst({
            where: {
                token: stringCode,
            }
        })
        console.log("User Token is: ", userToken);
        if (!userToken) {
            res.status(400).json({
                message: "Invalid token or no token found"
            })
            return
        }
        if (userToken.token != stringCode) {
            res.status(400).json({
                message: "Invalid token. Please request new code."
            })
            return
        }
        try {

            const userVerify = await prismaDb.user.update({
                where: {
                    email: userToken.email,
                },
                data: {
                    emailVerified: new Date()
                }
            })
            console.log("EMAIL_VERIFY_SUCCESS")
            res.status(200).json({
                success: true,
                message: "Email verified successfully",
                user: userVerify
            })
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `EMAIL_VERIFY_ERROR. Internal server error: ${error}`
            })
        }
    }

    export const forgetPassword = async (req: Request, res: Response): Promise<void> => {
        const { email } = req.body;
        if (!email) {
            res.status(400).json({
                message: "Please fill all the fields"
            })
            return
        }
        const user = await prismaDb.user.findUnique({
            where: {
                email: email
            }
        });
        console.log("User Data is: ", user);
        if (!user) {
            res.status(400).json({
                message: "User does not exist"
            })
            return
        }
        try {

            const token = crypto.randomUUID();
            console.log("Reset Token is: ", token);
            const tokenExpiry = new Date(Date.now() + 30 * 60 * 1000);
            const existingToken = await prismaDb.passwordReset.findFirst({
                where: {
                    email: user.email
                }
            })
            if (existingToken) {
                await prismaDb.passwordReset.deleteMany({
                    where: {
                        id: existingToken.id
                    }
                })
            }
            const resetToken = await prismaDb.passwordReset.create({
                data: {
                    token: token,
                    email: user.email,
                    expiresAt: tokenExpiry,
                }
            })

            await sendPasswordEmail(user.email, resetToken.token)

            res.status(200).json({
                success: true,
                message: "Password reset token sent successfully",
                token: resetToken
            })
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `FORGET_PASSWORD_ERROR. Internal server error: ${error}`
            })
        }
    }

    export const resetPassword = async (req: Request, res: Response): Promise<void> => {
        const { token } = req.params;
        const { password } = req.body;
        if (!token) {
            res.status(401).json({
                message: "Token Is Missing. Please request a new rest link"
            })
            return
        }
        if (!password) {
            res.status(400).json({
                message: "Please fill all the fields"
            })
            return
        }

        try {
            const checkToken = await prismaDb.passwordReset.findFirst({
                where: {
                    token: token
                }
            });

            if (!checkToken) {
                res.status(400).json({
                    message: "Token not found or is already used. Please request a new rest link"
                })
            }
            const checkUser = await prismaDb.user.findUnique({
                where: {
                    email: checkToken?.email
                }
            })
            if (!checkUser) {
                res.status(400).json({
                    message: "User not found or does not exist."
                })
            }
            const newPassword = await bcryptjs.hash(password, 10);
            await prismaDb.user.updateMany({
                where: {
                    email: checkUser?.email
                },
                data: {
                    password: newPassword
                }
            })
            await prismaDb.passwordReset.deleteMany({
                where: {
                    email: checkUser?.email
                }
            })
            res.status(200).json({
                success: true,
                message: "Password reset successfully",
                user: checkUser
            })
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `RESET_PASSWORD_ERROR. Internal server error: ${error}`
            })
        }
    }

    export const changePassword = async (req: Request, res: Response): Promise<void> => {

        const token = req.cookies?.token;
        if (!token) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: No token provided",
            });
            return
        }

        const decoded = jwt.decode(token);

        // Check if decoded is an object and has userId (type guard)
        if (!decoded || typeof decoded === 'string' || !('userId' in decoded)) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid token",
            });
            return
        }

        const userId = decoded?.userId;

        if (!userId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid token",
            });
            return
        }

        const { currentPassword, newPassword, confirmNewPassword } = req.body;
        if (!currentPassword || !newPassword || !confirmNewPassword) {
            res.status(400).json({
                success: false,
                message: "Please fill all the password fields",
            });
            return
        }

        // Validate if newPassword and confirmPassword match
        if (newPassword !== confirmNewPassword) {
            res.status(400).json({
                success: false,
                message: "New password and confirm password do not match",
            });
            return
        }
        try {
            const user = await prismaDb.user.findUnique({
                where: {
                    id: userId,
                    // password: hashedCurrentPassword
                }
            })
            if (!user) {
                res.status(404).json({
                    success: false,
                    message: "User not found",
                });
                return
            }
            const comparePassword = await bcryptjs.compare(currentPassword, user.password);
            if (!comparePassword) {
                res.status(401).json({
                    message: "Current Password is Wrong. Please Try again"
                })
                return
            }
            const newHashedPassword = await bcryptjs.hash(newPassword, 10)
            const updatePassword = await prismaDb.user.update({
                where: {
                    id: userId
                },
                data: {
                    password: newHashedPassword
                }
            })
            res.status(200).json({
                success: true,
                message: "Password Updated successfully",
                user: updatePassword
            })
        } catch (error) {
            res.status(500).json({
                success: false,
                message: `UPDATE_PASSWORD_ERROR. Internal server error or something went wrong: ${error}`
            })
        }
    }

    export const checkAuth = async (req: Request, res: Response): Promise<void> => {
        try {
            const user = await prismaDb.user.findUnique({
                where: {
                    id: req.userId
                },
                select: {
                    id: true,
                    username: true,
                    email: true,
                    emailVerified: true,
                    messages: true,
                    name: true,
                    projects: true,
                }
            })

            if (!user) {
                res.status(401).json({ success: false, message: 'Unauthorized. Please login again.' });
                return
            }

            res.status(200).json({ success: true, user })

        } catch (error) {
            console.error("Error checking authentication:", error);
            res.status(500).json({ success: false, message: 'Server Error. Please try again later.' });
        }
    }