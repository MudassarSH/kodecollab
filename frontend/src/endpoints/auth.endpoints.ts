import axios, { AxiosError } from "axios";
import { create } from "zustand";

const API_URL = import.meta.env.VITE_AUTH_API_URL;
axios.defaults.withCredentials = true;


interface register {
    name: string,
    email: string,
    password: string,
    // confirmPassword: string,
}

interface User {
    id: string;
    name: string;
    emailVerified: boolean;
    email: string;
    username: string;
    projects: string;
}

interface verifyEmail {
    code: string | number,
}

interface resendVerficationCode {
    email: string
}

interface login {
    email: string,
    password: string,
}

interface forgetPassword {
    email: string,
}
interface ResetPasswordRequest {
    token: string | null | undefined;
    password: string;
}

interface ResetPasswordResponse {
    data: {
        success: boolean;
        message: string;
    }
}


interface ApiResponse {
    data: {
        success: boolean,
        message: string,
        user?: User | null  // Replace 'any' with your user interface if you have one
    }
}


interface AuthEndpoints {
    user: User | null,
    error: null | string,
    success: null | boolean,
    message: null | string,
    isAuthenticated: boolean,
    isLoading: boolean,
    checkingAuth: boolean,


    //All authenticaion endpoints
    authCheck: () => Promise<void>
    signUp: (data: register) => Promise<ApiResponse | undefined>
    verifyEmail: (data: verifyEmail) => Promise<ApiResponse | undefined>
    resendVerificationEmail: (data: resendVerficationCode) => Promise<void>
    login: (data: login) => Promise<ApiResponse | undefined>
    logout: () => Promise<void>
    forgetPassword: (data: forgetPassword) => Promise<ApiResponse | undefined>
    resetPassword: (data: ResetPasswordRequest) => Promise<ResetPasswordResponse | undefined>
}


export const authEnpoints = create<AuthEndpoints>((set) => ({
    user: null,
    error: null,
    success: null,
    isAuthenticated: false,
    isLoading: false,
    checkingAuth: true,
    message: null,


    authCheck: async () => {
        set({ checkingAuth: true, isLoading: true });
        try {
            const response = await axios.get(`${API_URL}/check-auth`);
            if (response.data.success) {
                set({
                    success: response.data?.success,
                    isAuthenticated: true,
                    isLoading: false,
                    checkingAuth: false,
                    user: response.data.user
                });
            }
        } catch (error) {
            set({
                user: null,
                isAuthenticated: false,
                checkingAuth: false,
                isLoading: false,
                error: axios.isAxiosError(error)
                    ? error.response?.data?.error || 'Authentication failed'
                    : 'An unexpected error occurred',
            });
        }
    },
    signUp: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/register`, data);
            set({
                success: true,
                message: response.data.message,
                user: response?.data.user,
                isLoading: false,
            })
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.user,
                }
            }
        } catch (error: unknown) {
            console.error('Getting Error during registration:', error);

            // Type assertion with type guard
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Register! Please Try Again...";

            set({
                error: errorMessage,
                isLoading: false,
                success: false,
                message: errorMessage
            });

            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    user: undefined,
                }
            };
        }
    },
    verifyEmail: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/verify-email`, data);
            set({
                success: true,
                message: response.data.message,
                isLoading: false,
                user: response?.data.user
            });
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.user,
                }
            };
        } catch (error: unknown) {
            console.error('Getting Error during email Verification:', error);

            // Type assertion with type guard
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Verification Failed! Please Try Again...";
            set({
                error: errorMessage,
                isLoading: false,
                success: false,
                message: errorMessage
            });

            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    user: undefined
                }
            };
        }
    },
    resendVerificationEmail: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/resend-email`, data);
            set({
                success: true,
                message: response.data.message,
                isLoading: false,
            })
        } catch (error: unknown) {
            console.error('Error during sending email verification email:', error);

            const axiosError = error as AxiosError<{ error: string }>;
            const errorMessage = axiosError.response?.data?.error || "Failed to to send Email verification email! Please Try Again...";

            set({
                error: errorMessage,
                isLoading: false
            });
        }
    },
    login: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/login`, data);
            
            set({
                // ...responseData,
                success: true,
                message: response.data.message,
                user: response?.data.user,
                isLoading: false,
                isAuthenticated: true,
            })
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.user,
                }
            }
        } catch (error: unknown) {
            console.error('Getting Error during email login:', error);

            // Type assertion with type guard
            const axiosError = error as AxiosError<{ message: string }>;
            const errorMessage = axiosError.response?.data?.message || "Failed to Login! Please Try Again...";
            set({
                error: errorMessage,
                isLoading: false,
                success: false,
                message: errorMessage
            });

            // Return error response in the same format
            return {
                data: {
                    success: false,
                    message: errorMessage,
                    user: null
                }
            };
        }
    },
    logout: async () => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/logout`);
            set({
                success: true,
                message: response.data.message,
                isLoading: false,
                isAuthenticated: false,
                user: null
            })
        } catch (error) {
            console.error('Error during logout:', error);
            set({
                error: "Failed to Logout! Please Try Again...", isLoading: false

            });
        }
    },
    forgetPassword: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/forget-password`, data)
            set({
                success: true,
                message: response.data.message,
                isLoading: false,
            })
            return {
                data: {
                    success: true,
                    message: response.data.message,
                    user: response?.data.user,
                }
            }
        } catch (error: unknown) {
            console.error('Error during sending new password email:', error);

            const axiosError = error as AxiosError<{ error: string }>;
            const errorMessage = axiosError.response?.data?.error || "Failed to to send RESET PASSWORD email! Please Try Again...";

            set({
                error: errorMessage,
                isLoading: false
            });
        }
    },
    resetPassword: async (data) => {
        set({ isLoading: true, error: null, success: null, message: null });
        try {
            const response = await axios.post(`${API_URL}/reset-password/${data.token}`, { password: data.password });
            
           
            
            set({
                success: true,
                message: response.data.message,
                isLoading: false,
            })

            return {
                data: {
                    success: true,
                    message: response.data.message,
                }
            }
        } catch (error: unknown) {
            console.error('Error during setting new password:', error);

            const axiosError = error as AxiosError<{ error: string }>;
            const errorMessage = axiosError.response?.data?.error || "Failed to RESET PASSWORD! Please Try Again...";

            set({
                error: errorMessage,
                isLoading: false
            });
            return undefined
        }
    },
}))