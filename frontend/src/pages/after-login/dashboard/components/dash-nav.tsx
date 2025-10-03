import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Code2, Settings, User, LogOut, Bell, Menu, X, Home, FolderOpen, Users, BookOpen } from "lucide-react"
import { authEnpoints } from "@/endpoints/auth.endpoints"

interface DashboardNavProps {
  userName: string
  userEmail: string
}

export function DashboardNav({ userName, userEmail }: DashboardNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { logout } = authEnpoints();


  const logoutFunction = async () => {
    await logout();
    navigate("/login")
  }

  const initials = userName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .toUpperCase()

  return (
    <header className="border-b border-zinc-800 sticky top-0 z-40 w-full backdrop-blur-xl bg-black/90">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <Code2 className="h-6 w-6 text-purple-500" />
          <span className="font-bold text-xl">KodeCollab</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            to="/projects"
            className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <FolderOpen className="h-4 w-4" />
            Projects
          </Link>
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          
          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder.svg?height=32&width=32" alt={userName} />
                  <AvatarFallback className="bg-purple-600 text-white text-sm">{initials}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-zinc-900 border-zinc-800" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none text-white">{userName}</p>
                  <p className="text-xs leading-none text-zinc-400">{userEmail}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-zinc-800" />
              <DropdownMenuItem className="text-zinc-300 hover:bg-zinc-800 hover:text-white">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-zinc-300 hover:bg-zinc-800 hover:text-white">
                <Link to={'/settings'} className="flex item-center">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-zinc-800" />
              <DropdownMenuItem className="text-zinc-300 hover:bg-zinc-800 hover:text-white" onClick={logoutFunction}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-zinc-400"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-black/95 backdrop-blur-xl">
          <nav className="container py-4 space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Home className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              to="/projects"
              className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FolderOpen className="h-4 w-4" />
              Projects
            </Link>
            <Link
              to="/collaborate"
              className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Users className="h-4 w-4" />
              Collaborate
            </Link>
            <Link
              to="/docs"
              className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <BookOpen className="h-4 w-4" />
              Docs
            </Link>
            <div className="border-t border-zinc-800 pt-2 mt-2">
              <Link
                to="/notifications"
                className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Bell className="h-4 w-4" />
                Notifications
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
