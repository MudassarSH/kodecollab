import React, { useEffect, useState } from 'react';
import Editor from './Editor';
import Preview from './Preview';
import Header from './Header';
import { SidebarProvider, Sidebar as ShadcnSidebar } from "@/components/ui/sidebar";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { PanelLeft, PanelRight } from 'lucide-react';
import { Button } from '../ui/button';
import { FileData, FileSystemNode } from './EditorTypes';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { fetchFileContent } from '@/endpoints/fileReading.endpoints';
import { hydrateMonacoModels, toFileUri } from '../Editor/vfs-auto-import';
import * as monaco from 'monaco-editor'


const Layout: React.FC<{ initialTree?: FileSystemNode[], projectName: string, projectLanguage: string }> = ({ initialTree = [], projectName, projectLanguage }) => {
  const projectId = useParams<{ projectId: string }>();

  const FILE_SERVER = import.meta.env.VITE_FILE_URL;
  const [tree, setTree] = useState<FileSystemNode[]>(initialTree);
  const [activeTab, setActiveTab] = useState<string>('');
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState('explorer');
  const [loadingFiles, setLoadingFiles] = useState<Set<string>>(new Set());
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 })


  const loadFileContent = async (filePath: string) => {
    try {
      const content = await fetchFileContent(filePath, projectId.projectId);
      if (content.success === true) {
        setTree(prev => updateFileContent(prev, filePath, content.content));
        setLoadingFiles(prev => new Set(prev).add(filePath));
      }
      return content;
    } catch (error) {
      console.error('Failed to load file content:', error);
      toast.error('Failed to load file content');
      return ''
    } finally {
      setLoadingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(filePath);
        return newSet
      })
    }
  }


  const updateFileContent = (tree: FileSystemNode[], filePath: string, content: string): FileSystemNode[] => {
    return tree.map((node) => {
      if (node.path === filePath && !node.isFolder) {
        return { ...node, content }
      }
      if (node.isFolder) {
        return { ...node, children: updateFileContent(node.children, filePath, content) }
      }
      return node;
    })
  }

  const handleFileSelect = async (filePath: string) => {
    if (!filePath) {
      console.error("File path is undefined or empty");
      return;
    }
    const fileNode = findNodeByPath(tree, filePath);
    if (!filePath || fileNode.isFolder) {
      console.error("File not found or is a folder");
      return
    };
    if (!openTabs.includes(filePath)) {
      setOpenTabs(prev => [...prev, filePath])
    }
    setActiveTab(filePath);

    const fileData = fileNode as FileData;
    if (!fileData.content || fileData.content.trim() === '') {
      const content = await loadFileContent(filePath);
      return content;
    }

  }

  const findNodeByPath = (tree: FileSystemNode[], path: string): FileSystemNode | null => {
    for (const node of tree) {
      if (node.path === path) return node;
      if (node.isFolder) {
        const found = findNodeByPath(node.children, path);
        if (found) return found
      }
    }
    return null;
  }


  const handleTabClose = (filePath: string) => {
    const newTabs = openTabs.filter((path) => path !== filePath)
    setOpenTabs(newTabs)
    if (activeTab === filePath && newTabs.length > 0) {
      setActiveTab(newTabs[newTabs.length - 1])
    } else if (activeTab === filePath && newTabs.length === 0) {
      setActiveTab('');
    }
  }

  const handleFileChange = (filePath: string, content: string) => {
    setTree(prevTree => updateFileContent(prevTree, filePath, content));
  };

  useEffect(() => {
    hydrateMonacoModels(tree)
  }, [tree])

  const hasFileBeenModified = (filePath: string) => {
    const model = monaco.editor.getModel(toFileUri(filePath));
    return model !== null && model.getValue().trim() !== ''
  }

  const getFileContent = (filePath: string) => {
    const model = monaco.editor.getModel(toFileUri(filePath));
    return model ? model.getValue() : '';
  }

  const filterModifiedFiles = (tree: FileSystemNode[]): FileSystemNode[] => {
    return tree.reduce((acc, item) => {
      if (item.isFolder) {
        const filterChildren = item.children ? filterModifiedFiles(item.children) : [];
        if (filterChildren.length > 0) {
          acc.push({
            ...item,
            children: filterChildren
          })
        }
      } else {
        const filePath = item.path;
        const actualContent = getFileContent(filePath);
        if (hasFileBeenModified(filePath) && actualContent.trim() !== '') {
          acc.push({
            ...item,
            content: actualContent
          })
        }
      }
      return acc;
    }, []);
  }


  const handleSave = async () => {
    const modifiedFiles = filterModifiedFiles(tree);
    if (modifiedFiles.length === 0) {
      toast('No changes to save!',
        {
          icon: '⚠️',
          style: {
            borderRadius: '10px',
            background: '#333',
            color: '#fff',
          },
        }
      );
      return
    }
    const payload = {
      projectId: projectId.projectId,
      files: modifiedFiles,
    }
    try {
      const res = await axios.post(`${FILE_SERVER}/bulk-create`, payload);
      console.log("The tree response: ", res);
      if (res.data.success) {
        toast.success(`Project saved (${modifiedFiles.length}) files successfully`);
      } else {
        toast.error("Failed to save the project")
      }
    } catch (error) {
      toast.error("Failed to save the project with error.", error);
      console.error(error);
    }
  };

  return (
    <SidebarProvider defaultOpen={sidebarOpen} open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="flex flex-col h-screen bg-cs-bg w-full">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} projectName={projectName} onSave={handleSave} />

        <div className="h-9 bg-cs-sidebar justify-between border-b border-cs-border flex items-center px-3">
          <div className="flex justify-between items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              title='Explorer'
              onClick={() => {
                if (activeSidebarTab === 'explorer' && sidebarOpen) {
                  setSidebarOpen(false)
                } else {
                  setActiveSidebarTab('explorer')
                  setSidebarOpen(true)
                }
              }}
              className={`w-7 h-7 text-cs-text-muted flex items-center justify-center hover:bg-none hover:text-cs-text ${activeSidebarTab === 'explorer' && sidebarOpen ? 'bg-[#2a2a2a] border-l-2 border-white' : ''}`}
            >
              <PanelLeft size={16} />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className={`h-7 w-7 text-cs-text-muted hover:text-cs-text ${showPreview ? "bg-[#2a2a2a] border-r-2 border-white" : ""}`}
              onClick={() => setShowPreview(!showPreview)}
            >
              <PanelRight size={16} />
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <ResizablePanelGroup direction="horizontal" className="flex-1 ">
            <ResizablePanel defaultSize={50} minSize={30} className='flex flex-col'>
              <Editor
                items={tree}
                setItems={setTree}
                activeFile={activeTab}
                projectId={projectId.projectId}
                openTabs={openTabs}
                onFileSelect={handleFileSelect}
                onFileChange={handleFileChange}
                onCursorPosition={setCursorPosition}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
                onTabClose={handleTabClose}
                loadingFiles={loadingFiles}
              />
            </ResizablePanel>

            {showPreview && (
              <>
                <ResizableHandle withHandle />
                <ResizablePanel defaultSize={30} minSize={30}>
                  <Preview
                    className="h-full"
                    onClose={() => setShowPreview(false)}
                    projectName={projectName}
                    projectLanguage={projectLanguage}
                  />
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>

        <div className="h-7 bg-cs-tab-inactive border-t border-cs-border flex items-center px-2 text-xs text-cs-text-muted">
          <div>KodeCollab - Sandbox (Web)</div>
          <div className="ml-auto">Ln {cursorPosition.line}, Col {cursorPosition.column}</div>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default Layout;
