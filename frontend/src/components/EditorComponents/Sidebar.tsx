
import { useState } from 'react';
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, FilePlus, FolderIcon, FolderPlus, Trash2Icon } from "lucide-react";
import { FileIcon } from '@/components/Editor/file-and-folder-system/icons-function/get-File-Icon';
import { FileSystemNode } from './EditorTypes';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Button } from '../ui/button';


interface FileSystemPanelProps {
  items: FileSystemNode[];
  activeFilePath?: string;
  onFileSelect?: (fileId: string) => void;
  onAddFile?: (name: string, parentPath: string | null) => void;
  onAddFolder?: (name: string, parentPath: string | null) => void;
  onDeleteItem?: (itemPath: string) => void;
  className?: string;

}

const Sidebar = ({
  items = [],
  activeFilePath,
  onAddFile,
  onAddFolder,
  onDeleteItem,
  onFileSelect,
  className
}: FileSystemPanelProps) => {
  const [fileName, setNewFileName] = useState("");
  const [folderName, setFolderName] = useState("");
  const [addTargetFolderPath, setAddTargetFolderPath] = useState<string | null>(null);
  const [isDialogAddFileOpen, setIsDialogAddFileOpen] = useState(false);
  const [isAddFolderDialog, setIsFolderDialogOpen] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    nodebox: true,
    src: true
  });

  const handleAddFile = () => {
    console.log(`Handle add file clicked`)
    if (onAddFile && fileName.trim()) {
      console.log(`Handle add file clicked and logs are ${onAddFile} and ${fileName.trim()}`)
      onAddFile(fileName.trim(), addTargetFolderPath);
      setNewFileName("");

      setIsDialogAddFileOpen(false);
    }
  }


  const handleAddFolder = () => {
    if (onAddFolder && folderName.trim()) {
      console.log(`Handle add file clicked and logs are ${onAddFolder} and ${folderName.trim()}`)
      onAddFolder(folderName.trim(), addTargetFolderPath);
      setFolderName("");
      setIsFolderDialogOpen(false);
    }
  }
  const toggleFolder = (folderPath: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderPath]: !prev[folderPath]
    }));
  };

  const renderItem = (item: FileSystemNode, depth = 0) => {
    const isFolder = item.isFolder === true;
    const isExpanded = expandedFolders[item.path];

    const isActive = !isFolder && activeFilePath === item.path;

    return (
      <div key={item.path}>
        <div
          className={cn(
            "flex items-center px-2 hover:bg-slate-900 py-1 text-cs-text-muted hover:text-cs-text cursor-pointer",
            depth > 0 && "pl-4",
            isActive && 'bg-cs-accent text-cs-text'
          )}
          style={{ paddingLeft: `${(depth + 1) * 0.5}rem` }}
          onClick={() => {
            if (isFolder) {
              toggleFolder(item.path);
            } else if (onFileSelect) {
              onFileSelect(item.path);
            }
          }}
        >
          {isFolder ? (
            item.children && item.children.length > 0 ? (
              isExpanded ? <ChevronDown className="w-4 h-4 mr-1 text-center" /> : <ChevronRight className="w-4 h-4 mr-1" />
            ) : (
              <FolderIcon className="w-4 h-4 mr-1  text-center" />
            )
          ) : (
            <FileIcon fileName={item.name} className='w-4 h-4 mr-2 rounded-md' />
          )
          }
          <span className="text-sm ml-1 cursor-pointer"> {item.name}</span>
          <div className="ml-auto gap-1 flex ">
            {isFolder && (
              <>
                <button
                  className='text-cs-text-muted hover:text-cs-text'
                  onClick={e => {
                    e.stopPropagation();
                    setAddTargetFolderPath(item.path);
                    setIsDialogAddFileOpen(true)
                  }}
                  title='Add File'
                >
                  <FilePlus size={14} />
                </button>
                <button
                  className='text-cs-text-muted hover:text-cs-text'
                  onClick={e => {
                    e.stopPropagation();
                    setAddTargetFolderPath(item.path);
                    setIsFolderDialogOpen(true)
                  }}
                  title='Add Folder'
                >
                  <FolderPlus size={14} />
                </button>
              </>
            )}
            <button
              className='text-cs-text-muted hover:text-red-600'
              onClick={e => {
                e.stopPropagation();
                onDeleteItem(item.path)
              }}
              title='Delete'
            >
              <Trash2Icon size={14} />
            </button>
          </div>
        </div>
        {isFolder && isExpanded && item.children && (
          <div>{item.children.map(child => renderItem(child, depth + 1))}</div>
        )}
      </div>
    )
  };

  // Only render root-level items
  const rootItems = items.filter((item) => !item.parentPath || item.parentPath === null);

  return (
    <div className={cn("bg-cs-sidebar border-r border-cs-border flex flex-col h-full", className)}>
      <div className="p-2 font-bold text-sm border-b border-cs-border flex items-center">
        <span>EXPLORER</span>
        <div className="ml-auto flex gap-1">
          {/* Add File */}
          <Dialog open={isDialogAddFileOpen} onOpenChange={setIsDialogAddFileOpen}>
            <DialogTrigger asChild>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => {
                  setAddTargetFolderPath(null);
                  setIsDialogAddFileOpen(true);
                }}
              >
                <FilePlus size={16} />
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-[#252526] text-white border-gray-700">
              <DialogHeader>
                <DialogTitle>Add New File</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Input
                  placeholder="File name"
                  value={fileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="bg-[#3c3c3c] border-gray-700"
                  onKeyDown={(e) => e.key === "Enter" && handleAddFile()}
                />
                <Button onClick={handleAddFile}>Create File</Button>
              </div>
            </DialogContent>
          </Dialog>
          {/* Adding the Folder Dialog  */}
          <Dialog open={isAddFolderDialog} onOpenChange={setIsFolderDialogOpen}>
            <DialogTrigger asChild>
              <button
                className="text-gray-400 hover:text-white"
                onClick={() => {
                  setAddTargetFolderPath(null);
                  setIsFolderDialogOpen(true);
                }}
              >
                <FolderPlus size={16} />
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-[#252526] text-white border-gray-700">
              <DialogHeader>
                <DialogTitle>Add New Folder</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Input
                  placeholder="Folder name"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  className="bg-[#3c3c3c] border-gray-700"
                  onKeyDown={(e) => e.key === "Enter" && handleAddFolder()}
                />
                <Button onClick={handleAddFolder}>Create Folder</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="overflow-y-auto flex-1">
        {rootItems.map((item) => renderItem(item, 0))}
      </div>
    </div>
  );
};

export default Sidebar;
