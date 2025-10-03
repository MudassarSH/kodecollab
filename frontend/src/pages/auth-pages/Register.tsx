

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { RegisterSchema } from "@/schema/index"
import { authEnpoints } from "@/endpoints/auth.endpoints"
import toast from "react-hot-toast"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { EyeIcon, EyeOffIcon, Loader2, UserPlus } from "lucide-react"
import VerficationPage from "./verify-email"

type RegisterFormData = {
  name: string;
  username: string;
  email: string;
  password: string;
  // confirmPassword: string,
}

const RegisterPage = () => {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { signUp, error, isLoading } = authEnpoints()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: "",
      username: '',
      email: "",
      password: "",
      // confirmPassword: ""
    },
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const result = await signUp(data)
      if (result?.data.success === true) {
        toast.success(result.data.message)
        setIsSubmitted(true)
      } else {
        toast.error(error || "Registration failed")
      }
    } catch (error: unknown) {
      toast.error(error.message || "An unexpected error occurred")
      console.error("Register Failed:", error)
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
          {!isSubmitted ? (
            <>
              <CardHeader className="space-y-1 bg-gradient-to-r from-indigo-800 to-purple-600 text-white">
                <CardTitle className="text-3xl font-bold text-center">Create an Account</CardTitle>
                <CardDescription className="text-center text-white/80">
                  Sign up to get started with WellAppoint
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 mx-auto">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" placeholder="Johndoe321" {...register("username")} className="h-10" />
                    {errors.username && <p className="text-sm text-red-500">{errors.username.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" placeholder="John Doe" {...register("name")} className="h-10" />
                    {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                  </div>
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
                        {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                      </div>
                    </div>
                    {errors.password && <p className="text-sm text-red-500">{errors.password.message}</p>}
                  </div>
                  <div className="pt-2">
                    <Button type="submit" className="w-full h-11 btn-primary" disabled={isLoading}>
                      {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="mr-2 h-4 w-4" />
                      )}
                      Sign Up
                    </Button>
                  </div>
                </form>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4 bg-gray-50  px-6 py-4">
                <div className="w-full border-t border-gray-200 my-1"></div>
                <p className="text-sm text-black text-center w-full">
                  Already have an account?{" "}
                  <Link to="/login" className="text-primary font-medium hover:text-primary/80 transition">
                    Log in
                  </Link>
                </p>
              </CardFooter>
            </>
          ) : (
            <VerficationPage />
          )}
        </Card>
      </motion.div>
    </div>
  )
}

export default RegisterPage