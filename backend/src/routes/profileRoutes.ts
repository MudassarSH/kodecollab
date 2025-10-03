import { Router } from "express";
import { middleware } from "../security/middleware";
import { deleteProfile, getProfile, updateProfile } from "../controller/profile.controller";

const profileRoute = Router();
profileRoute.use(middleware);

profileRoute.post('/update', updateProfile);
profileRoute.get('/get', getProfile);
profileRoute.delete('/delete', deleteProfile);

export default profileRoute;