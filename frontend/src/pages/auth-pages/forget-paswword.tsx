import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { ForgetPasswordSchema } from "@/schema/index"
import { authEnpoints } from "@/endpoints/auth.endpoints"
import toast from "react-hot-toast"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, Loader2, CheckCircle, ArrowLeft } from "lucide-react"

interface ForgetPasswordFormData {
  email: string
}

const ForgetPassword = () => {
  const [isSubmitted, setIsSubmitted] = useState(false)
  const { forgetPassword, isLoading } = authEnpoints()

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(ForgetPasswordSchema),
    defaultValues: {
      email: "",
    },
  })

  const watchedEmail = watch("email", "")

  const onSubmit = async (data: ForgetPasswordFormData) => {
    try {
      const response = await forgetPassword({ email: data.email })

      if (response?.data.success) {
        toast.success(response.data.message || "Reset link sent successfully!")
        setIsSubmitted(true)
      } else {
        toast.error(
          response?.data.message || "Failed to send reset link. Either email is incorrect or account does not exist",
        )
      }
    } catch (error) {
      console.error("Password reset error:", error)
      toast.error("Something went wrong. Please try again later.")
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
                <CardTitle className="text-2xl font-bold text-center">Forgot Password</CardTitle>
                <CardDescription className="text-center text-white/80">
                  Enter your email to reset your password
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                  <div className="pt-2">
                    <Button type="submit" className="w-full h-11 btn-primary" disabled={isLoading || !watchedEmail}>
                      {isLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Mail className="mr-2 h-4 w-4" />
                      )}
                      Send Reset Link
                    </Button>
                  </div>
                </form>
              </CardContent>
            </>
          ) : (
            <>
              <CardContent className="text-center p-6 pt-10">
                <div className="flex items-center justify-center w-16 h-16 mx-auto bg-green-100 text-green-600 rounded-full mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <CardTitle className="text-2xl mb-2">Email Sent Successfully</CardTitle>
                <CardDescription className="text-gray-600 mb-6">
                  If an account exists with this email, you'll receive a password reset link shortly. Please check your
                  inbox and spam folder.
                </CardDescription>
              </CardContent>
            </>
          )}
          <CardFooter className="flex justify-center bg-gray-50 px-6 py-4">
            <Button variant="ghost" asChild className="text-primary hover:text-primary/80 hover:bg-gray-100">
              <Link to="/login">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Login
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

export default ForgetPassword