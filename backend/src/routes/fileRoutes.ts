import { Router } from "express";
// import { renameFile, saveBulkFiles } from "../controller/file.controller";
import { renameFile } from "../controller/file.controller";
import { createFile, deleteFile, saveBulkFiles } from '../controller/cloud-file-connection/file.controller'
import multer from "multer";
import { middleware } from "../security/middleware";
const upload = multer();
const fileRoutes = Router();

fileRoutes.use(middleware)

// fileRoutes.post('/create-file', upload.none(), createFile);
fileRoutes.post('/create-file', upload.none(), createFile);
fileRoutes.post('/bulk-create', upload.none(), saveBulkFiles);
fileRoutes.delete('/delete', upload.none(), deleteFile);
fileRoutes.put('/rename', upload.none(), renameFile);

export default fileRoutes;