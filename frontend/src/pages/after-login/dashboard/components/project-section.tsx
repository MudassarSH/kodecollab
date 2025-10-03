import { ProjectCard } from '@/components/project-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Filter, FolderOpen, Plus, Search } from 'lucide-react'
import React from 'react'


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
interface ProjectSectionProps {
    searchTerm: string;
    setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
    filterLanguage: string;
    setFilterLanguage: React.Dispatch<React.SetStateAction<string>>;
    filteredProjects: Project[];
    handleProject: (project: Project) => void;
    deleteTheProject: (projectId: string) => void;
    setIsCreateDialogOpen: (value: React.SetStateAction<boolean>) => void;
}

const ProjectSection: React.FC<ProjectSectionProps> = ({
    searchTerm,
    setSearchTerm,
    filterLanguage,
    setFilterLanguage,
    filteredProjects,
    handleProject,
    deleteTheProject,
    setIsCreateDialogOpen
}) => {
    return (
        <div className="space-y-6 min-h-screen">
            <div className="flex space-y-6 flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <h2 className="text-2xl font-bold">Your Projects</h2>
                <div className="flex gap-4 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-zinc-400 h-4 w-4" />
                        <Input
                            placeholder="Search projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 bg-zinc-800 border-zinc-700 w-full sm:w-64"
                        />
                    </div>
                    <Select value={filterLanguage} onValueChange={setFilterLanguage}>
                        <SelectTrigger className="bg-zinc-800 border-zinc-700 w-full sm:w-40">
                            <Filter className="mr-2 h-4 w-4" />
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-zinc-700">
                            <SelectItem value="all" className="text-white hover:bg-zinc-700">
                                All Languages
                            </SelectItem>
                            <SelectItem value="JavaScript" className="text-white hover:bg-zinc-700">
                                JavaScript
                            </SelectItem>
                            <SelectItem value="Python" className="text-white hover:bg-zinc-700">
                                Python
                            </SelectItem>
                            <SelectItem value="TypeScript" className="text-white hover:bg-zinc-700">
                                TypeScript
                            </SelectItem>
                            <SelectItem value="C#" className="text-white hover:bg-zinc-700">
                                C#
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Projects Grid */}
            {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            onOpen={handleProject}
                            // onToggleStar={() => toggleStar(project.id)}
                            onDelete={() => deleteTheProject(project.id.toString())}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <FolderOpen className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
                    <h3 className="text-lg font-medium text-zinc-400 mb-2">No projects found</h3>
                    <p className="text-zinc-500 mb-4">
                        {searchTerm || filterLanguage !== "all"
                            ? "Try adjusting your search or filter criteria."
                            : "Create your first project to get started!"}
                    </p>
                    {!searchTerm && filterLanguage === "all" && (
                        <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Your First Project
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}

export default ProjectSection
