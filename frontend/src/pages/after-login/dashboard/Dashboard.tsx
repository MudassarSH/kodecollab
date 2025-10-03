import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, FolderOpen, Star, GitBranch, Users, TrendingUp, User, User2, Loader2, DoorClosed } from "lucide-react"
import { DashboardNav } from "./components/dash-nav"
import { StatsCard } from "@/components/StatsCard"
import { authEnpoints } from "@/endpoints/auth.endpoints"
import { ProjectEndpoint } from "@/endpoints/project.endpoints"
import toast from "react-hot-toast"
import FooterPage from "@/components/Footer"
import ProjectSection from "./components/project-section"
import { Tabs, TabsContent, TabsTrigger } from "@/components/ui/tabs"
import { TabsList } from "@radix-ui/react-tabs"
import { RoomEnpoints } from "@/endpoints/room.endpoints"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CreateRoom, JoinRoom } from "@/schema"
import { Switch } from "@/components/ui/switch"

interface CreateRoomDate {
  name: string;
  projectId?: string;
}

interface Project {
  id: number
  name: string
  description: string
  projectLanguage: string
  updatedAt: string;
  isStarred: boolean
  isPublic: boolean
  collaborators: number
}

interface JoinRoomDate {
  roomCode: string;
}


const languageTemplates = [
  { name: "JAVASCRIPT", description: "Node.js starter with Express", icon: "🟨" },
  { name: "PYTHON", description: "Flask web application template", icon: "🐍" },
  { name: "TYPESCRIPT", description: "Next.js with TypeScript setup", icon: "🔷" },
  { name: "JAVA", description: "Spring Boot REST API", icon: "☕" },
  { name: "C", description: "Basic C++ console application", icon: "⚡" },
  { name: "GO", description: "Go web server with Gin", icon: "🐹" },
  { name: "RUST", description: "Rust CLI application template", icon: "🦀" },
]

export default function Dashboard() {
  const navigate = useNavigate();
  const { projects, createProject, deleteProject, getProjects } = ProjectEndpoint();
  const { createRoom, getSingleRoomByCode } = RoomEnpoints();
  const [searchTerm, setSearchTerm] = useState("")
  const [filterLanguage, setFilterLanguage] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isCreateDialogOpen2, setIsCreateDialogOpen2] = useState(false);
  const [connectProject, setIsConnectProject] = useState(false);
  const [loading, setIsLoading] = useState(false)
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    language: "",
  });

  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    formState: { errors: errorCreate },
    setValue,
    watch
  } = useForm({
    resolver: zodResolver(CreateRoom),
    defaultValues: {
      name: '',
      projectId: ''
    },
  })
  const {
    register: registerJoin,
    handleSubmit: handleSubmitJoin,
    formState: { errors: errorJoin },
  } = useForm({
    resolver: zodResolver(JoinRoom),
    defaultValues: {
      roomCode: ''
    },
  })

  useEffect(() => {
    document.title = "Dashboard - KodeCollab"
    getProjects();
  }, [])

  const { user } = authEnpoints();
  const userName = user.username;
  const name = user.name;
  const userEmail = user.email;

  const filteredProjects: Project[] = Array.isArray(projects) ? projects.filter((project) => {
    const matchesResult = (project.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) || (project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesLanguage = filterLanguage === 'all' || project.projectLanguages === filterLanguage;
    return matchesResult && matchesLanguage;
  }) : [];

  const handleCreateProject = async () => {
    if (newProject.name && newProject.language) {
      const payload = {
        name: newProject.name,
        description: newProject.description || `New ${newProject.language} project`,
        projectLanguage: newProject.language,
      }

      const res = await createProject(payload)
      if (res?.data?.success) {
        toast.success(res.data.message)
        setNewProject({ name: "", description: "", language: "" });
        setIsCreateDialogOpen(false)
        getProjects();
      }
    }
  }

  const handleProject = (project) => {
    navigate(`/editor/${project.id}`)
  }
  
  const deleteTheProject = async (projectId: string) => {
    try {
      const res = await deleteProject(projectId);
      if (res.data.success) {
        toast.success(res.data.message)
        getProjects();
      }
    } catch (error) {
      toast.error("Failed to delete the project and something went wrong");
    }
  }

  const toggleConenct = (checked: boolean) => {
    setIsConnectProject(checked)
    if (!checked) {
      setValue('projectId', '', { shouldDirty: true })
    }
  }

  const handleCreateRoom = async (data: CreateRoomDate) => {
    setIsLoading(true)
    try {
      const response = await createRoom(data);
      console.log("Room creation response is: ", response);
      if (response.data.success) {
        const roomId = response.data.room.id;
        setIsCreateDialogOpen2(false)
        toast.success("Room created successfully, redirecting");
        navigate(`/session/${roomId}`)
      }
    } catch (error) {
      toast.error("Something went wrong while creating the room ", error);
    } finally {
      setIsLoading(false)
    }  
  }

  const handleJoinRoom = async (data: JoinRoomDate) => {
    setIsLoading(true)
    try {
      const response = await getSingleRoomByCode(data.roomCode)
      if (response.data.success) {
        const roomId = response.data.room.id;
        setIsCreateDialogOpen2(false)
        toast.success('Room found and joining, redirecting...')
        navigate(`/session/${roomId}`)
      } else {
        toast.error("Room not found")
        setIsCreateDialogOpen2(false)
      }
    } catch (error) {
      toast.error("Something went wrong while creating the room ", error);
    } finally {
      setIsLoading(false)
    }
    
  }

  const stats = {
    totalProjects: 0,
    starredProjects: 0,
    publicProjects: 0,
    totalCollaborators: 0,
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <DashboardNav userName={userName} userEmail={userEmail} />

      <main className="container py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Welcome back, {name.split(" ")[0]}! 👋</h1>
              <p className="text-zinc-400">Ready to build something amazing today?</p>
            </div>
            <div className="space-x-4">
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="mr-2 h-4 w-4" />
                    New Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Create New Project</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                      Start a new coding project with your preferred language and template.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Project Name</Label>
                      <Input
                        id="name"
                        placeholder="My Awesome Project"
                        value={newProject.name}
                        onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                        className="bg-zinc-800 border-zinc-700"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description (Optional)</Label>
                      <Input
                        id="description"
                        placeholder="Brief description of your project"
                        value={newProject.description}
                        onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                        className="bg-zinc-800 border-zinc-700"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="language">Programming Language</Label>
                      <Select
                        value={newProject.language}
                        onValueChange={(value) => setNewProject({ ...newProject, language: value })}
                      >
                        <SelectTrigger className="bg-zinc-800 border-zinc-700">
                          <SelectValue placeholder="Select a language" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-zinc-700">
                          {languageTemplates.map((lang) => (
                            <SelectItem key={lang.name} value={lang.name} className="text-white hover:bg-zinc-700">
                              <div className="flex items-center gap-2">
                                <span>{lang.icon}</span>
                                <div>
                                  <div>{lang.name}</div>
                                  <div className="text-xs text-zinc-400">{lang.description}</div>
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="border-zinc-700">
                      Cancel
                    </Button>
                    <Button onClick={handleCreateProject} className="bg-purple-600 hover:bg-purple-700">
                      Create Project
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog open={isCreateDialogOpen2} onOpenChange={setIsCreateDialogOpen2}>
                <DialogTrigger asChild>
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="mr-2 h-4 w-4" />
                    New/Join Room
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Create/Join Room</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                      Start a new room and collab with others or join room.
                    </DialogDescription>
                  </DialogHeader>
                  <Tabs defaultValue="create">
                    <TabsList>
                      <TabsTrigger value="create">
                        <Plus size={14} />
                        <span>Create Room</span>
                      </TabsTrigger>
                      <TabsTrigger value="join">
                        <User size={14} />
                        <span>Join Room</span>
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="create" >
                      <form onSubmit={handleSubmitCreate(handleCreateRoom)}>
                        <div className="space-y-6">
                          <div className="grid gap-2">
                            <Label htmlFor="name">Room Name</Label>
                            <Input
                              id="name"
                              placeholder="My Awesome Room"
                              {...registerCreate('name')}
                              className="bg-zinc-800 border-zinc-700"
                            />
                            {errorCreate.name && <p className="text-sm text-red-500">{errorCreate.name.message}</p>}
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Switch id="connect-project"
                                  checked={connectProject}
                                  onCheckedChange={toggleConenct}
                                />
                                <Label htmlFor="connect-project">Want to connect the project</Label>
                              </div>
                              {connectProject && (
                                <div className="grid gap-2 mt-2">
                                  <Label htmlFor="language">Select the project you want to connect</Label>
                                  <Select
                                    value={watch('projectId') || ''}
                                    onValueChange={(value) => setValue('projectId', value, { shouldDirty: true })}
                                  >
                                    <SelectTrigger className="bg-zinc-800 border-zinc-700">
                                      <SelectValue placeholder="Select a Project" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-800 border-zinc-700">
                                      {filteredProjects.map((project) => (
                                        <SelectItem key={project.id} value={project.id.toString()} className="text-white hover:bg-zinc-700">
                                          <div className="flex items-center gap-2">
                                            <div>
                                              <div>{project.name}</div>
                                              <div className="text-xs text-zinc-400">{project.description}</div>
                                            </div>
                                          </div>
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              )}
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen2(false)} className="border-zinc-700">
                              Cancel
                            </Button>
                            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DoorClosed className="mr-2 h-4 w-4" />}
                              Create Room
                            </Button>
                          </DialogFooter>
                        </div>
                      </form>
                    </TabsContent>
                    <TabsContent value="join">
                      <form onSubmit={handleSubmitJoin(handleJoinRoom)}>
                        <div className="space-y-6">
                          <div className="grid gap-2">
                            <Label htmlFor="roomCode">Room Code</Label>
                            <Input
                              id="roomCode"
                              placeholder="123456"
                              {...registerJoin('roomCode')}
                              className="bg-zinc-800 border-zinc-700"
                            />
                            {errorJoin.roomCode && <p className="text-sm text-red-500">{errorJoin.roomCode.message}</p>}
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsCreateDialogOpen2(false)} className="border-zinc-700">
                              Cancel
                            </Button>
                            <Button type="submit" className="bg-purple-600 hover:bg-purple-700">
                              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <User2 className="mr-2 h-4 w-4" />}
                              Join Room
                            </Button>
                          </DialogFooter>
                        </div>
                      </form>
                    </TabsContent>
                  </Tabs>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Projects"
              value={0}
              icon={<FolderOpen className="h-5 w-5" />}
              trend="+2 this week"
              color="text-blue-400"
            />
            <StatsCard
              title="Starred Projects"
              value={stats.starredProjects}
              icon={<Star className="h-5 w-5" />}
              trend="3 favorites"
              color="text-yellow-400"
            />
            <StatsCard
              title="Public Projects"
              value={stats.publicProjects}
              icon={<Users className="h-5 w-5" />}
              trend="Shared with community"
              color="text-green-400"
            />
            <StatsCard
              title="Collaborators"
              value={stats.totalCollaborators}
              icon={<GitBranch className="h-5 w-5" />}
              trend="Across all projects"
              color="text-purple-400"
            />
          </div>
        </div>

        <ProjectSection
          handleProject={handleProject}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterLanguage={filterLanguage}
          filteredProjects={filteredProjects}
          deleteTheProject={deleteTheProject}
          setFilterLanguage={setFilterLanguage}
          setIsCreateDialogOpen={setIsCreateDialogOpen}
        />

        <div className="mt-12">
          <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-zinc-900/50 border-zinc-800 hover:border-blue-500/50 transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-400">
                  <TrendingUp className="h-5 w-5" />
                  Explore Templates
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Browse community templates and starter projects
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800 hover:border-green-500/50 transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-400">
                  <Users className="h-5 w-5" />
                  Join Collaboration
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Accept invitations to collaborate on projects
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </main>

      <FooterPage />
    </div>
  )
}
