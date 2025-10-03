import { useState } from "react"
import { Button } from "@/components/ui/button";
import Tippy from '@tippyjs/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Star, MoreVertical, Play, Edit, Share, Trash2, Users, Globe, Lock, Clock } from "lucide-react"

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

interface ProjectCardProps {
  project: Project
  // onToggleStar: () => void
  onDelete: () => void
  onOpen: (project: Project)=> void
}

const languageColors: Record<string, string> = {
  JAVASCRIPT: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  PYTHON: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  TYPESCRIPT: "bg-blue-600/20 text-blue-300 border-blue-600/30",
  "C#": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  "C": "bg-purple-500/20 text-purple-400 border-purple-500/30",
  JAVA: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  GO: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  RUST: "bg-orange-600/20 text-orange-300 border-orange-600/30",
  PHP: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
}

export function ProjectCard({ project, onDelete, onOpen }: ProjectCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const date = new Date(project.updatedAt);


  const languageColorClass = languageColors[project.projectLanguage] || "bg-zinc-500/20 text-zinc-400 border-zinc-500/30"

  return (
    <>
      <Card className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/5 group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-semibold text-white group-hover:text-purple-300 transition-colors truncate">
                {project.name}
              </CardTitle>
              <CardDescription className="text-zinc-400 mt-1 line-clamp-2">
                {/* <Tippy
                  content={project.description}
                  animation='shift-away'
                  theme="translucent"
                > */}
                  <span
                    style={{
                      width: '300px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: 'inline-block',
                      cursor: 'pointer',
                      verticalAlign: 'top'
                    }}
                    tabIndex={0} // for accessibility
                    title={project.description}
                  >
                    {project.description}
                  </span>
                {/* </Tippy> */}
              </CardDescription>
            </div>
            <div className="flex items-center gap-1 ml-2">
              {/* <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-zinc-400 hover:text-yellow-400"
                onClick={onToggleStar}
              >
                <Star className={`h-4 w-4 ${project.isStarred ? "fill-yellow-400 text-yellow-400" : ""}`} />
                <span className="sr-only">Toggle star</span>
              </Button> */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white">
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">More options</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-zinc-900 border-zinc-800" align="end">
                  <DropdownMenuItem 
                  className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  onClick= {()=> onOpen(project)}
                  >
                    <Play className="mr-2 h-4 w-4" />
                    Open Project
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-zinc-300 hover:bg-zinc-800 hover:text-white">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Details
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-zinc-300 hover:bg-zinc-800 hover:text-white">
                    <Share className="mr-2 h-4 w-4" />
                    Share Project
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-zinc-800" />
                  <DropdownMenuItem
                    className="text-red-400 hover:bg-red-900/20 hover:text-red-300"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Project
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={`text-xs ${languageColorClass}`}>
                {project.projectLanguage}
              </Badge>
              <div className="flex items-center gap-1 text-zinc-500">
                {project.isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                <span className="text-xs">{project.isPublic ? "Public" : "Private"}</span>
              </div>
              {project.collaborators > 0 && (
                <div className="flex items-center gap-1 text-zinc-500">
                  <Users className="h-3 w-3" />
                  <span className="text-xs">{project.collaborators}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 text-zinc-500 mt-3">
            <Clock className="h-3 w-3" />
            <span className="text-xs">Updated {date.toDateString()}</span>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-zinc-900 border-zinc-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Are you sure you want to delete "{project.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="bg-red-600 hover:bg-red-700 text-white">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

