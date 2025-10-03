import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectEndpoint } from "@/endpoints/project.endpoints";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ProjectSection from "../dashboard/components/project-section";
import FooterPage from "@/components/Footer";
import { DashboardNav } from "../dashboard/components/dash-nav";
import { authEnpoints } from "@/endpoints/auth.endpoints";


const languageTemplates = [
    { name: "JAVASCRIPT", description: "Node.js starter with Express", icon: "🟨" },
    { name: "PYTHON", description: "Flask web application template", icon: "🐍" },
    { name: "TYPESCRIPT", description: "Next.js with TypeScript setup", icon: "🔷" },
    { name: "JAVA", description: "Spring Boot REST API", icon: "☕" },
    { name: "C", description: "Basic C++ console application", icon: "⚡" },
    { name: "GO", description: "Go web server with Gin", icon: "🐹" },
    { name: "RUST", description: "Rust CLI application template", icon: "🦀" },
]

const ProjectPage = () => {
    const { user } = authEnpoints();
    const navigate = useNavigate();
    const { projects, error, createProject, deleteProject, getProjects, updateProject, isLoading, listProjects } = ProjectEndpoint();
    const [filterLanguage, setFilterLanguage] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [newProject, setNewProject] = useState({
        name: "",
        description: "",
        language: "",
    })

    useEffect(() => {
        document.title = "Projects - KodeCollab"
        getProjects();
    }, []);


    const filteredProjects = Array.isArray(projects) ? projects.filter((project) => {
        const matchesResult = (project.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) || (project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
        const matchesLanguage = filterLanguage === 'all' || project.projectLanguages === filterLanguage;
        return matchesResult && matchesLanguage;
    }) : [];

    // Function to create the project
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
                // window.location.reload();
                getProjects();
            }
        } catch (error) {
            toast.error("Failed to delete the project and something went wrong");
        }
    }
    return (
        <div className="min-h-screen bg-black text-white">
            <DashboardNav userEmail={user.email} userName={user.username} />
            <div className="container py-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Projects</h1>
                    </div>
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
            </div>
            <FooterPage />
        </div>
    )
}

export default ProjectPage
