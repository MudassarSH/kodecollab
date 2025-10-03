import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import LoginPage from "./pages/auth-pages/Login";
import RegisterPage from "./pages/auth-pages/Register";
import VerficationPage from "./pages/auth-pages/verify-email";
import ForgetPassword from "./pages/auth-pages/forget-paswword";
import ResetPassword from "./pages/auth-pages/reset-password";
import LandingPage from "./pages/landing-page/page";
import { useEffect } from "react";
import { authEnpoints } from "./endpoints/auth.endpoints";
import { LoaderPinwheel } from "lucide-react";
import Dashboard from "./pages/after-login/dashboard/Dashboard";
import PrivacyPolicy from "./pages/public-pages/privacy-policy";
import SettingsPage from "./pages/after-login/setting-page";
import EditorLayout from "./pages/Index";
import TermsAndConditionPage from "./pages/public-pages/terms-page";
import ProjectPage from "./pages/after-login/project-page/ProjectPage";
import { Outlet } from "react-router-dom";
import CollabWorkSpace from "./pages/after-login/collab/CollabWorkspace";

export const ProtectedLayout = () => {
  const { isAuthenticated, user, checkingAuth } = authEnpoints();
  if (checkingAuth) {
    return (
      <div className="flex justify-center items-center h-screen w-full">
        <LoaderPinwheel className="size-20 animate-spin" />
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to={'/login'} replace />
  }
  if (user && !user?.emailVerified) {
    return <Navigate to={'/verify'} replace />
  }
  return <Outlet />
}

function App() {
  const { authCheck, isAuthenticated, checkingAuth } = authEnpoints();

  useEffect(() => {
    document.title = "KodeCollab Ultimate Web-based IDE"
    authCheck();
  }, [])

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <LoaderPinwheel className="size-20 animate-spin" />
      </div>
    );
  }


  return (
    <div className='w-full min-h-screen p-0 m-0'>
      <BrowserRouter>
        <Routes>
          {/* <Route path='/' element={isAuthenticated ? <Dashboard /> : <Home />}></Route> */}
          <Route path='/login' element={<LoginPage />}></Route>
          <Route path='/register' element={<RegisterPage />}></Route>
          <Route path='/verify' element={<VerficationPage />}></Route>
          <Route path='/forget-password' element={<ForgetPassword />}></Route>
          <Route path='/reset-password/:token' element={<ResetPassword />}></Route>

          {/* After Logged iN Routes  */}
          <Route path='/' element={isAuthenticated ? <Dashboard /> : <LandingPage />}></Route>
          {/* Protected Routes */}
          <Route element={<ProtectedLayout />}>
            <Route path='/projects' element={<ProjectPage />}></Route>
            <Route path='/settings' element={<SettingsPage />}></Route>

            {/* After clicking and going to editor page */}
            <Route path='/editor/:projectId' element={<EditorLayout />}></Route>
            {/* Collab Routes  */}
            {/* <Route path="/session/:roomId" element={<CollabPage />}></Route> */}
            <Route path="/session/:roomId" element={<CollabWorkSpace />}></Route>
          </Route>
          {/* Public pages */}
          <Route path="/privacy" element={<PrivacyPolicy />}></Route>
          <Route path="/terms" element={<TermsAndConditionPage />}></Route>
          <Route
            path="*"
            element={
              <div className="flex justify-center items-center h-screen">
                <h1 className="text-2xl">404 - Page Not Found</h1>
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  )
};

export default App;
