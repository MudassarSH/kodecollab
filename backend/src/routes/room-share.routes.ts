import { Router } from "express";
import { createRoom, deleteRoom, getAllRoom, getRoom, getRoomByCode, updateRoom } from "../controller/room.controller";
import { middleware } from "../security/middleware";

const roomRoutes = Router();

roomRoutes.post('/room', middleware, createRoom)
roomRoutes.get('/rooms', middleware, getAllRoom)
roomRoutes.get('/rooms/:roomId', getRoom)
roomRoutes.get('/rooms/getRoomByCode/:roomCode', getRoomByCode)
roomRoutes.put('/rooms/:roomId', middleware, updateRoom)
roomRoutes.delete('/rooms/:roomId', middleware, deleteRoom)

export default roomRoutes