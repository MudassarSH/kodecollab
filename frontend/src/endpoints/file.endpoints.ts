import axios from "axios";
import { create } from "zustand";

const FILE_END_URL = import.meta.env.VITE_FILE_API_URL;
axios.defaults.withCredentials = true;

interface FileCreation {
    fileName: string | null;
    extension: string | null;
    content: string | null;
    parentPath?:string | null;
    projectId: string | null;
}

interface DeleteFile {
    fileName: string | null;
    extension: string | null;
    parentPath?:string | null;
    projectId: string | null;
}

interface RenameFile {
    oldPath: string | null;
    newPath: string | null;
    parentPath?:string | null;
    projectId: string | null;
}

interface APIResponse {
    data: {
        success: boolean | null;
        message: string | null;
        filePath?: string | null;
    }
}

interface FileEndpoints {
    isLoading: boolean | null;
    message: string | null;
    success: string | null;
    error: string | null;
    filePath: string | null;


    createFile: (data: FileCreation) => Promise<APIResponse | null>;
    deleteFile: (data: DeleteFile) => Promise<APIResponse | null>;
    renameFile: (data: RenameFile) => Promise<APIResponse | null>;
}

export const fielEndpoints = create<FileEndpoints>((set) => ({
    isLoading: false,
    error: null,
    message: null,
    success: null,
    filePath: null,

    createFile: async (data) => {
        set({ isLoading: true });
        try {
            const response = await axios.post(`${FILE_END_URL}/create`, data);
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.message,
                    filePath: response.data?.filePath,
                })
            }
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    filePath: response.data.filePath,
                }
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'File creation failed'
                    : 'An unexpected error occurred',
            });
        }
    },

    deleteFile: async (data) => {
        set({ isLoading: true });
        try {
            const response = await axios.delete(`${FILE_END_URL}/delete`, { data })
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.message,
                    filePath: response.data.filePath,
                })
            }
            return {
                data: {
                    success: response.data.success,
                    message: response.data.message,
                    filePath: response.data.filePath,
                }
            }
        } catch (error) {
            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'File deletion failed'
                    : 'An unexpected error occurred',
            });
        }
    },
    renameFile: async (data) => {
        set({ isLoading: true});
        const response = await axios.put(`${FILE_END_URL}/rename`, data);
        if(response.data.success){
            set({
                isLoading: false,
                success: response.data.success,
                message: response.data.message,
                filePath: response.data.filePath,
            })
        }
        return {
            data:{
                success: true,
                message: response.data.message,
                filePath: response.data.filePath,
            }
        }
    },
}))