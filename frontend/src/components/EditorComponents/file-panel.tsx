import { useState } from "react"
import { FileSystemNode, type FileData } from "./EditorTypes"
import { FolderPlus, FilePlus, Folder, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { FileIcon } from "../Editor/file-and-folder-system/icons-function/get-File-Icon"

interface FilesPanelProps {
  files: FileSystemNode[]
  activeFile: string
  onFileSelect: (fileId: string) => void
  onAddFile: (name: string) => void
  onAddFolder: (name: string) => void
  onDeleteFile: (fileId: string) => void
}

export default function FilesPanel({
  files,
  activeFile,
  onFileSelect,
  onAddFile,
  onAddFolder,
  onDeleteFile,
}: FilesPanelProps) {
  const [newFileName, setNewFileName] = useState("")
  const [isAddFileDialogOpen, setIsAddFileDialogOpen] = useState(false)
  const [isAddFolderDialogOpen, setIsAddFolderDialogOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState("")

  const handleAddFile = () => {
    if (newFileName.trim()) {
      onAddFile(newFileName)
      setNewFileName("")
      setIsAddFileDialogOpen(false)
    }
  }

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName)
      setNewFolderName("")
      setIsAddFolderDialogOpen(false)
    }
  }

  const getFileIcon = (file: FileData) => {
    if(file.isFolder){
      return <Folder size={20} className="text-gray-500"/>
    }

    return <FileIcon fileName={file.name} key={file.id}/>
  }

  // Root level files and folders
  const rootItems = files.filter((file) => file.parentId === null)

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-2 border-b border-gray-700">
        <h2 className="text-sm font-medium text-gray-200">FILES</h2>
        <div className="flex space-x-1">
          <Dialog open={isAddFileDialogOpen} onOpenChange={setIsAddFileDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <FilePlus size={14} />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-[#252526] text-white border-gray-700">
              <DialogHeader>
                <DialogTitle>Add New File</DialogTitle> 
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Input
                  placeholder="File name"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="bg-[#3c3c3c] border-gray-700"
                />
                <Button onClick={handleAddFile}>Create File</Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddFolderDialogOpen} onOpenChange={setIsAddFolderDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <FolderPlus size={14} />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-[#252526] text-white border-gray-700">
              <DialogHeader>
                <DialogTitle>Add New Folder</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Input
                  placeholder="Folder name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="bg-[#3c3c3c] border-gray-700"
                />
                <Button onClick={handleAddFolder}>Create Folder</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="overflow-y-auto flex-1 p-2">
        {rootItems.map((item) => (
          <div key={item.id} className="mb-1">
            <div
              className={`flex items-center p-1 rounded cursor-pointer ${
                activeFile === item.id ? "bg-[#37373d]" : "hover:bg-[#2a2d2e]"
              }`}
              onClick={() => {
                if (item.isFolder !== true) {
                  onFileSelect(item.id)
                }
              }}
            >
              <div className="mr-2">{getFileIcon(item as FileData)}</div>
              <span className="text-sm text-gray-300 truncate">{item.name}</span>
              {item.isFolder !== true && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteFile(item.id)
                  }}
                  className="ml-auto opacity-0 hover:opacity-100 text-gray-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
