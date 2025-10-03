// fix the navbar and footer issue 

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { UpdateProfile, ChangePasswordSchema } from "@/schema"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, CheckCircle, User, Shield, Bell } from "lucide-react"
import { authEnpoints } from "@/endpoints/auth.endpoints"
// import Navbar from "@/components/Navbar"
// import Footer from "@/components/Footer"
import toast from "react-hot-toast"
import axios from "axios"
import { profileEndpoints } from "@/endpoints/profile.endpoints"

// Define the profile interfaces
interface ProfileData {
  name: string
  email: string;
}


interface ChangePasswordInterface {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword?: string;
}


const SettingsPage = () => {
  const { user } = authEnpoints();
  const { getProfile, updateProfile, deleteProfile } = profileEndpoints();
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [profileData, setProfileData] = useState<ProfileData>(null)
  const [activeTab, setActiveTab] = useState("profile")

  // Patient form setup
  const profileForm = useForm({
    resolver: zodResolver(UpdateProfile),
    defaultValues: {
      name: "",
      email: '',
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  })


  // Fetch profile data
  useEffect(() => {
    //Meta Title
    document.title= "Settings - Code Verse";
    
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        if (user) {
          const response = await getProfile();
          if (response.data.success) {
            setProfileData(response.data.user);
            profileForm.reset({
              name: response.data.user.name,
              email: response.data.user.email
            })
          }
        }
      } catch (error) {
        toast.error("Failed to load profile");
      } finally {
        setIsLoading(false)
      }
    }
    fetchProfile()

  }, [user])




  const onUpdateProfile = async (formData: ProfileData) => {
    // Convert to PatientProfile type using type assertion with a specific type
    console.log("Formatted data is: ", formData);
    setIsSaving(true)
    try {
      const response = await updateProfile(formData)
      console.log("Reponse is of profile data", response)
      if (response.data.success) {
        setIsSuccess(true)
        toast.success("Profile updated successfully!")

        // Update local state
        if (profileData) {
          setProfileData({
            ...profileData,
          })
        }

        // Reset success state after a delay
        setTimeout(() => setIsSuccess(false), 3000)
        setTimeout(() => window.location.reload(), 2000)
      } else {
        toast.error(response.data.message || "Failed to update profile")
      }
    } catch (error: unknown) {
      console.error("Error updating doctor Profile:", error)

      // Type guard to check if error is an Axios error
      if (axios.isAxiosError(error) && error.response) {
        toast.error(
          error.response.data?.message || "An error occurred while updating your profile. Please try again later"
        )
      } else {
        toast.error("An error occurred while updating your profile. Please try again later")
      }
    } finally {
      setIsSaving(false)
    }
  }


  const onSubmitChangePassword = async (data: ChangePasswordInterface) => {
    setIsSaving(true)
    try {
      const response = await axios.post(`${import.meta.env.VITE_AUTH_API_URL}/password-update`, data)
      if (response.data.success) {
        setIsSuccess(true)
        toast.success("Password updated successfully!")
        // Reset success state after a delay
        setTimeout(() => setIsSuccess(false), 3000)
        setTimeout(() => window.location.reload(), 2000)
      } else {
        toast.error(response.data.message || "Failed to update password")
      }
    } catch (error: unknown) {
      console.error("Error updating password:", error)

      // Type guard to check if error is an Axios error
      if (axios.isAxiosError(error) && error.response) {
        toast.error(
          error.response.data?.message || "An error occurred while updating your password. Please try again later"
        )
      } else {
        toast.error("An error occurred while updating your password. Please try again later")
      }
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading || !profileData) {
    return (
      <div className="w-full min-h-screen flex flex-col bg-gradient-to-br from-indigo-50 to-blue-100">
        {/* <Navbar /> */}
        <div className="flex-grow flex items-center justify-center w-full">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-xl text-gray-700">Loading your profile...</p>
          </div>
        </div>
        {/* <Footer /> */}
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen flex flex-col bg-gradient-to-br from-indigo-50 to-blue-100">
      {/* <Navbar /> */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5 }}
        className="flex-grow w-full p-4 md:p-8"
      >
        <div className="max-w-4xl mx-auto w-full">
          <Card className="shadow-xl border-0 rounded-xl overflow-hidden w-full">
            <CardHeader className="bg-gradient-to-r from-primary to-indigo-600 text-white">
              <CardTitle className="text-2xl font-bold text-center">Account Settings</CardTitle>
              <CardDescription className="text-center text-white/80">
                Manage your account information and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger
                    value="profile"
                    className="data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </TabsTrigger>
                  <TabsTrigger
                    value="security"
                    className="data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Security
                  </TabsTrigger>
                  <TabsTrigger
                    value="notifications"
                    className="data-[state=active]:bg-primary data-[state=active]:text-white"
                  >
                    <Bell className="h-4 w-4 mr-2" />
                    Notifications
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="space-y-4 w-full">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-gray-800">Personal Information</h3>
                    <p className="text-sm text-gray-500">Update your personal information and profile details</p>
                  </div>
                  <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4 w-full">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" placeholder="John Doe" {...profileForm.register("name")} className="w-full" />
                      {profileForm.formState.errors.name && (
                        <p className="text-sm text-red-500">{profileForm.formState.errors.name.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email (not editable)</Label>
                      <Input id="email" type="email" disabled placeholder="John Doe" {...profileForm.register("email")} className="w-full" />
                      {profileForm.formState.errors.email && (
                        <p className="text-sm text-red-500">{profileForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full btn-primary" disabled={isSaving}>
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Changes
                        </>
                      ) : isSuccess ? (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" /> Saved Successfully
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </Button>
                  </form>

                </TabsContent>

                <TabsContent value="security" className="space-y-4 w-full">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-gray-800">Security Settings</h3>
                    <p className="text-sm text-gray-500">Manage your password and account security</p>
                  </div>
                  <Card className="border border-gray-200 w-full">
                    <CardHeader>
                      <CardTitle className="text-lg">Change Password</CardTitle>
                      <CardDescription>Update your password to keep your account secure</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit(onSubmitChangePassword)} className="space-y-4 w-full">
                        <div className="space-y-2">
                          <Label htmlFor="current-password">Current Password</Label>
                          <Input id="current-password" type="password" {...register("currentPassword")} />
                          {errors.currentPassword && (
                            <p className="text-sm text-red-500">{errors.currentPassword.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="new-password">New Password</Label>
                          <Input id="new-password" type="password" {...register("newPassword")} />
                          {errors.newPassword && <p className="text-sm text-red-500">{errors.newPassword.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirm-password">Confirm New Password</Label>
                          <Input id="confirm-password" type="password" {...register("confirmNewPassword")} />
                          {errors.confirmNewPassword && (
                            <p className="text-sm text-red-500">{errors.confirmNewPassword.message}</p>
                          )}
                        </div>
                        <Button type="submit" className="w-full btn-primary" disabled={isSaving}>
                          {isSaving ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating...
                            </>
                          ) : (
                            "Update Password"
                          )}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="notifications" className="space-y-4 w-full">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium text-gray-800">Notification Preferences</h3>
                    <p className="text-sm text-gray-500">Manage how you receive notifications and updates</p>
                  </div>

                  <Card className="border border-gray-200 w-full">
                    <CardContent className="pt-6">
                      <p className="text-center text-gray-500">
                        Notification settings will be available in a future update.
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="justify-center bg-gray-50 px-6 py-4">
              <p className="text-sm text-gray-500">All information is securely stored and protected.</p>
            </CardFooter>
          </Card>
        </div>
      </motion.div>
      {/* <Footer /> */}
    </div>
  )
}

export default SettingsPage
