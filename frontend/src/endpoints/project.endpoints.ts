import axios from "axios";
import { create } from "zustand";


const PROJECT_API_URL = import.meta.env.VITE_PROJECT_URL;
axios.defaults.withCredentials = true;


enum ProjectLanguages {
    JS = 'JAVASCRIPT',
    PY = 'PYTHON',
    java = 'JAVA',
    C = 'C',
    Rust = 'RUST',
    PHP = 'PHP',
    SWIFT = 'SWIFT',
    TS = 'TYPESCRIPT',
}

interface CreateProjectProps {
    name: string;
    description?: string;
    projectLanguage: string | null;
}

interface UpdateProjectProps {
    name: string;
    description?: string;
}

interface Project {
    id: string | null;
    name: string | null;
    projectLanguage: string | null;
    description?: string | null;
    creationDate?: Date | null;
    updationDate?: Date | null;
}

interface ApiResponse {
    data: {
        success: boolean,
        message: string,
        projects?: Project | null  // Replace 'any' with your user interface if you have one
    }
}

interface ProjectEndpoints {
    error: string | null;
    message: string | null;
    success: boolean | null;
    listProjects: boolean;
    isLoading: boolean;
    projects: Project | null;


    getProjects: () => Promise<ApiResponse | null>;
    createProject: (data: CreateProjectProps) => Promise<ApiResponse | null>;
    updateProject: (data: UpdateProjectProps, projectId:string) => Promise<ApiResponse | null>;
    deleteProject: (projectId: string) => Promise<ApiResponse | null>;
}

export const ProjectEndpoint = create<ProjectEndpoints>((set) => ({
    error: null,
    message: null,
    listProjects: false,
    isLoading: false,
    success: false,
    projects: null,

    getProjects: async ()=>{
        set({ isLoading: true });
        try {
            const response = await axios.get(`${PROJECT_API_URL}/all`);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data?.message || null,
                    projects: response.data.projects
                })
            }
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    projects: response?.data.projects,
                }
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile get failed'
                    : 'An unexpected error occurred',
            });
        }
    },

    createProject: async (data)=>{
        set({ isLoading: true });
        try {
            const response = await axios.post(`${PROJECT_API_URL}/create`, data);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                    projects: response.data.project,
                })
            }
            return{
                data:{
                    success: true,
                    message: response.data.message,
                    projects: response.data.project,
                }   
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile get failed'
                    : 'An unexpected error occurred',
            });
        }
    },
    updateProject: async (data, projectId)=>{
        set({ isLoading: true });
        try {
            const response = await axios.put(`${PROJECT_API_URL}/update/${projectId}`, data);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                    projects: response.data.updateProject,
                })
            }
            return{
                data:{
                    success: true,
                    message: response.data.message,
                    projects: response.data.updateProject,
                }
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile get failed'
                    : 'An unexpected error occurred',
            });
        }
    },
    deleteProject: async (projectId)=> {
        set({ isLoading: true });
        try {
            const response = await axios.delete(`${PROJECT_API_URL}/delete/${projectId}`);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                })
            }
            return {
                data:{
                    success: true,
                    message: response.data.message
                }
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile get failed'
                    : 'An unexpected error occurred',
            });
        }
    }
}))