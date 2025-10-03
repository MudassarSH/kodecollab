import * as z from 'zod';

export const RegisterSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    username: z.string().min(3, 'Username is required'),
    email: z.string().email('Invalid Email').min(1, "Email is required"),
    password: z.string().min(3, 'Password is required'),
})

export const LoginSchema = z.object({
    email: z.string().email("Invalid email").min(3, "Email is required"),
    password: z.string().min(3, 'password is required')
})

export const ForgetPasswordSchema = z.object({
    email: z.string().email("Invalid email").min(3, "Email is required"),
})

export const ResetPasswordSchema = z.object({
    password: z.string().min(3, 'Password is required'),
    confirmPassword: z.string().min(3, 'Confirm Password is required and must be same to the new password')
}).superRefine(({ password, confirmPassword }, ctx) => {
    if (password !== confirmPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Password do not match",
            path: ['confirmPassword']
        })
    }
})

export const ChangePasswordSchema = z.object({
    currentPassword: z.string().min(4, "Current Password is required to change the password"),
    newPassword: z.string().min(4, 'Password is required'),
    confirmNewPassword: z.string().min(4, 'Confirm Password is required and must be same to the new password'),
}).superRefine(({ newPassword, confirmNewPassword }, ctx) => {
    if (newPassword !== confirmNewPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Passwords do not match',
            path: ['confirmNewPassword']
        })
    }
})

export const EditRoomInfoSchema = z.object({
    name: z.string().min(3, 'Name is required'),
    description: z.string().optional()
})

export const UpdateProfile = z.object({
    name: z.string().min(3, 'Name is required'),
    email: z.string().email("Invalid email").min(3, "Email is required"),
})

export const CreateProject = z.object({
    name: z.string().min(3, 'Name is required!'),
    description: z.string().optional(),

})
export const CreateRoom = z.object({
    name: z.string().min(3, 'Name is required to create the room'),
    projectId: z.string().optional()
})
export const JoinRoom = z.object({
    roomCode: z.string().min(6, 'Room code is required!').max(6, 'Room code should not be more than 6 digits')
});
