import type React from "react"
import { useState } from "react"
import toast from "react-hot-toast"
import { authEnpoints } from "@/endpoints/auth.endpoints"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Mail, RefreshCw } from "lucide-react"
import axios from "axios"

const VerficationPage = () => {
  const navigate = useNavigate()
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const { isLoading, verifyEmail, resendVerificationEmail } = authEnpoints()
  const [resending, setResending] = useState(false)

  const handleChange = (index: number, value: string) => {
    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`) as HTMLInputElement
      if (nextInput) nextInput.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`) as HTMLInputElement
      if (prevInput) prevInput.focus()
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      // This is a placeholder - in a real app, you'd get the email from state or context
      await resendVerificationEmail({ email: "user@example.com" })
      toast.success("Verification code resent successfully")
    } catch (error: unknown) {
      console.error("Error while resending the email:", error)

      // Type guard to check if error is an Axios error
      if (axios.isAxiosError(error) && error.response) {
        toast.error(
          error.response.data?.message || "An error occurred while resending the email. Please try again later"
        )
      } else {
        toast.error("An error occurred while resending the email. Please try again later")
      }
    }  finally {
      setResending(false)
    }
  }

  const onSubmit = async () => {
    const otpString = otp.join("")
    if (otpString.length !== 6) {
      toast.error("Please enter a valid 6-digit code")
      return
    }
    try {
      const response = await verifyEmail({ code: otpString })
      if (response?.data.success === true) {
        toast.success("Email Verified Successfully. You can now login.")
        setTimeout(() => navigate("/login"), 2000)
      } else {
        toast.error(response?.data.message || "Verification failed. Please try again.")
      }
    } catch (error) {
      console.error("Something went wrong:", error)
      toast.error("Verification failed. Please try again.")
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-br from-gray-900 to-black">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl border-0 rounded-xl overflow-hidden">
          <CardHeader className="space-y-1 bg-gradient-to-r from-indigo-800 to-purple-600 text-white">
            <div className="mx-auto bg-white rounded-full w-16 h-16 flex items-center justify-center mb-2">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold text-center">Verify Your Email</CardTitle>
            <CardDescription className="text-center text-white/80">
              Please enter the 6-digit verification code sent to your email
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex justify-between mb-6 gap-2">
              {otp.map((digit, index) => (
                <Input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-12 text-2xl text-center p-0 rounded-lg"
                />
              ))}
            </div>
            <Button onClick={onSubmit} className="w-full h-11 btn-primary" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Verify Email"}
            </Button>
          </CardContent>
          <CardFooter className="flex justify-center bg-gray-50 px-6 py-4">
            <Button
              variant="ghost"
              className="text-primary hover:text-primary/80 hover:bg-gray-100"
              onClick={handleResend}
              disabled={resending}
            >
              {resending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Didn't receive the code? Resend
            </Button>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

export default VerficationPage