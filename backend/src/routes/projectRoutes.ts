import { Router } from "express";
import { middleware } from "../security/middleware";
import { createProject, deleteProject, listProjects, updateProject } from "../controller/project-management.controller";
// import { getFileContent, listProjectFiles } from "../controller/readingProject.controller";
// import { getFileContent } from "../controller/readingProject.controller";
import { listProjectFiles, getFileContent} from '../controller/cloud-file-connection/readingProject.controller'
const projectRoutes = Router();
projectRoutes.use(middleware);

// Project endpoints
projectRoutes.get('/all', listProjects);
projectRoutes.post('/create', createProject);
projectRoutes.delete('/delete/:projectId', deleteProject);
projectRoutes.put('/update/:projectId', updateProject);

// Files present in the project endpoints
projectRoutes.get('/:projectId/files', listProjectFiles);
projectRoutes.get('/:projectId/file-content', getFileContent);

export default projectRoutes;