import axios from "axios";
import { create } from "zustand";


const PROFILE_URL = import.meta.env.VITE_PROFILE_API_URL;
axios.defaults.withCredentials = true;

interface UpdateProfile{
    name: string;
    email: string;
}

interface User {
    emailVerified: boolean;
    name: string;
    email: string;
    username: string;
    projects: string;
}

interface ApiResponse {
    data: {
        success: boolean,
        message: string,
        user?: User | null  // Replace 'any' with your user interface if you have one
    }
}


interface ProfileEndpoints {
    user: User | null;
    error: string | null;
    message: string | null;
    success: boolean | null;
    isLoading: boolean | null;
    profile: boolean | null;


    getProfile: () => Promise<ApiResponse | null>;
    updateProfile: (data: UpdateProfile) => Promise<ApiResponse | null>;
    deleteProfile: () => Promise<void>
}

export const profileEndpoints = create<ProfileEndpoints>((set)=>({
    user: null,
    error: null,
    message: null,
    success: false,
    isLoading: false,
    profile: false,


    getProfile: async ()=>{
        set({ isLoading: true });
        try {
            const response = await axios.get(`${PROFILE_URL}/get`);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                    getProfile: response.data.getProfile,
                    profile: response.data.success,
                })
            };
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.getProfile,
                }
            }
        } catch (error) {
            set({
                user: null,
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile get failed'
                    : 'An unexpected error occurred',
            });
        }
    },

    updateProfile: async (data)=>{
        set({ isLoading: true });
        try {
            const response = await axios.post(`${PROFILE_URL}/update`, data);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                    user: response.data.profile,
                })
            };
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.profile,
                }
            }
        } catch (error) {
            set({
                user: null,
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile updation failed'
                    : 'An unexpected error occurred',
            });
        }
    },

    deleteProfile: async ()=>{
        set({ isLoading: true });
        try {
            const response = await axios.delete(`${PROFILE_URL}/delete`);
            if(response.data.success){
                set({
                    success: response.data.success,
                    message: response.data.message,
                    user: response.data.profile,
                })
            }
        } catch (error) {
            set({
                user: null,
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Profile updation failed'
                    : 'An unexpected error occurred',
            });
        }
    },
}))