import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { LoginSchema } from "@/schema/index"
import { authEnpoints } from "@/endpoints/auth.endpoints"
import toast from "react-hot-toast"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { EyeIcon, EyeOffIcon, Loader2, LogIn } from "lucide-react"
import axios from "axios"

interface login {
    email: string
    password: string
}

const LoginPage = () => {
    const { login, error, isLoading } = authEnpoints()
    const [showPassword, setShowPassword] = useState(false)
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(LoginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    const onSubmit = async (data: login) => {
        try {
            const result = await login(data)
            console.log("Resulst is: ", result)
            if (result?.data.success === true) {
                toast.success(result.data.message)
                navigate('/')
            } else {
                toast.error(error || "Login failed")
            }
        } catch (error: unknown) {
            console.error("Error updating password:", error)

            if (axios.isAxiosError(error) && error.response) {
                toast.error(
                    error.response.data?.message || "An error occurred while login. Please try again later"
                )
            } else {
                toast.error("An error occurred while login. Please try again later")
            }
        }
    }

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 to-black flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                <Card className="shadow-xl border-0 rounded-xl overflow-hidden">
                    <CardHeader className="space-y-1 bg-gradient-to-r from-indigo-800 to-purple-600 text-white">
                        <CardTitle className="text-3xl font-bold text-center">Welcome Back</CardTitle>
                        <CardDescription className="text-center text-white/80">
                            Enter your credentials to access your account
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="john.doe@example.com"
                                    {...register("email")}
                                    className="h-10"
                                />
                                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        {...register("password")}
                                        className="h-10"
                                    />
                                    <div
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400"
                                    >
                                        {showPassword ? <EyeOffIcon className="h-5 w-5 bg-transparent" /> : <EyeIcon className="h-5 w-5" />}
                                    </div>
                                </div>
                                {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
                            </div>
                            <div className="pt-2">
                                <Button type="submit" className="w-full h-11 bg-white text-black rounded-md btn-primary" disabled={isLoading}>
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                                    Sign In
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4 bg-gray-50 px-6 py-4">
                        <Link to="/forget-password" className="text-sm text-primary hover:text-primary/80 transition">
                            Forgot password?
                        </Link>
                        <div className="w-full border-t border-gray-200 my-1"></div>
                        <p className="text-sm text-gray-800">
                            Don't have an account?{" "}
                            <Link to="/register" className="text-primary font-medium hover:text-primary/80 transition">
                                Sign up
                            </Link>
                        </p>
                    </CardFooter>
                </Card>
            </motion.div>
        </div>
    )
}

export default LoginPage