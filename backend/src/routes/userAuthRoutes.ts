import { Router } from "express";
import { changePassword, checkAuth, emailVerify, forgetPassword, login, logout, registerRoute, resetPassword } from "../controller/auth.controller";
import { middleware } from "../security/middleware";


const userRoutes = Router();

userRoutes.get('/check-auth', middleware ,checkAuth);

userRoutes.post('/register', registerRoute);
userRoutes.post('/login', login);
userRoutes.post('/logout', logout);
userRoutes.post('/password-update', changePassword);
userRoutes.post('/verify-email', emailVerify);
userRoutes.post('/forget-password', forgetPassword);
userRoutes.post('/reset-password/:token', resetPassword);

// Update the profile


export default userRoutes;