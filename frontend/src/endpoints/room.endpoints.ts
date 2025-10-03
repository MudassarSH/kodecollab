import axios, { AxiosError } from "axios";
import { create } from 'zustand'

const project_url = import.meta.env.VITE_ROOM_URL;
axios.defaults.withCredentials = true;


interface CreateRoom {
    name: string;
    projectId?: string;
}

interface UpdateRoom {
    name: string;
}

interface RoomData {
    id: string;
    name: string;
    ownerId: string;
    owner: string;
    projectId?: string;
    patricipants: string;
    roomCode: string;
    messages: string;
    createdAt: Date;
    updatedAt: Date;
}

interface ApiResponse {
    data: {
        success: boolean;
        message: string;
        room?: RoomData | null;
        projectId?: string;
    }
}

interface RoomEndpoints {
    error: string | null;
    success: boolean | null;
    message: string | null;
    isLoading: boolean;
    room?: RoomData | RoomData[] | null;
    projectId?: string;

    createRoom: (data: CreateRoom) => Promise<ApiResponse | null>;
    getSingleRoom: (roomId: string) => Promise<ApiResponse | null>;
    getSingleRoomByCode: (roomCode: string) => Promise<ApiResponse | null>;
    updateRoom: (data: UpdateRoom, roomId: string) => Promise<ApiResponse | null>;
}

export const RoomEnpoints = create<RoomEndpoints>((set) => ({
    success: null,
    error: null,
    isLoading: false,
    message: null,
    room: null,

    createRoom: async (data) => {
        set({ isLoading: true })
        try {
            const response = await axios.post(`${project_url}/room`, data);
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.room
                })
            }
            return {
                data: {
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.room,
                }
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Create the room! Please Try Again...";

            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Room creation get failed'
                    : 'An unexpected error occurred',
            });
            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    room: undefined,
                }
            };
        }
    },
    getSingleRoom: async (roomId) => {
        set({ isLoading: true })
        try {
            const response = await axios.get(`${project_url}/rooms/${roomId}`)
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.room,
                    projectId: response.data.room?.project?.id
                })
            }
            return {
                data: {
                    success: response.data.success,
                    message: response.data.messsage,
                    room: response.data.room,
                    projectId: response.data.room?.project?.id
                }
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Get the room! Please Try Again...";

            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Room detail fetching get failed'
                    : 'An unexpected error occurred',
            });
            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    room: undefined,
                }
            };
        }
    },
    getSingleRoomByCode: async (roomCode) => {
        set({ isLoading: true });
        try {
            const response = await axios.get(`${project_url}/rooms/getRoomByCode/${roomCode}`)
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.messsage,
                    room: response.data.room
                })
            }
            return {
                data: {
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.room
                }
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Fetch the room by code! Please Try Again...";

            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Room creation get failed'
                    : 'An unexpected error occurred',
            });
            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    room: undefined,
                }
            };
        }
    },
    updateRoom: async (data, roomId) => {
        set({ isLoading: true })
        try {
            const response = await axios.put(`${project_url}/v1/collab/rooms/${roomId}`, data);
            if (response.data.success) {
                set({
                    isLoading: false,
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.updatedRoom
                })
            }
            return {
                data: {
                    success: response.data.success,
                    message: response.data.message,
                    room: response.data.updatedRoom
                }
            }
        } catch (error) {
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Update the room! Please Try Again...";

            set({
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Room updation get failed'
                    : 'An unexpected error occurred',
            });
            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    room: undefined,
                }
            };
        }
    },
}))