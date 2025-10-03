import React, { useEffect, useState } from "react"
// import CodeEditor from "../Editor/code-editor"
import CodeEditor from "../Editor/code-editor-with-ai"
import { ResizablePanel, ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { getFileExtension, getMonacoLanguage } from "../Editor/file-and-folder-system/FileExtension"
import Sidebar from "./Sidebar"
import { addFile, addFolder } from "../Editor/file-and-folder-system/folder-to-tree"
import { cn } from "@/lib/utils"
import { FileData, FileSystemNode } from "./EditorTypes"
import { disposeModel, ensureModelForFile } from "../Editor/vfs-auto-import"
import { OpenAICompletionConfig } from "../Editor/ai-completion/openai-completion"
import axios from "axios"

interface HomeEditorProps {
  items: FileSystemNode[];
  setItems: React.Dispatch<React.SetStateAction<FileSystemNode[]>> | null;
  projectId: string;
  activeFile: string;
  openTabs: string[];
  onFileSelect: (fileId: string) => void;
  onFileChange: (fileId: string, content: string) => void;
  onTabClose: (fileId: string) => void;
  loadingFiles: Set<string>;
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>
  onCursorPosition?: (position: { line: number, column: number }) => void;
}

export default function Home({
  items,
  setItems,
  activeFile,
  projectId,
  onFileSelect,
  openTabs,
  onFileChange,
  loadingFiles,
  sidebarOpen,
  setSidebarOpen,
  onCursorPosition,
  onTabClose }: HomeEditorProps) {

  const [consoleOutput, setConsoleOutput] = useState<string[]>([])
  const [PreviewCollapsed, setPreviewCollapsed] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')
  const backendUrl = import.meta.env.VITE_BACKEND_HOST;

  const [openAIConfig, setOpenAIConfig] = useState<OpenAICompletionConfig>({
    backendUrl: backendUrl,
    model: 'gpt-4o-mini-2024-07-18',
    maxTokens: 100,
    temperature: 0.1,
    enabled: false, // Start disabled
    debounceMs: 1500,
    minTriggerLength: 4
  })

  useEffect(() => {
    const checkBackend = async () => {
      setBackendStatus('checking');
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        const response = await axios.get(`${backendUrl}/api/v1/healthCheck`, { signal: controller.signal });
        console.log("Response is: ", response);
        clearTimeout(timeoutId);
        if (response.status >= 200) {
          if (response.data.success) {
            setBackendStatus('connected');
            console.log('✅ Backend connected successfully');
          } else {
            setBackendStatus('disconnected');
            console.log('❌ Backend responded with error:', response.status);
          }
        } else {
          setBackendStatus('disconnected');
          console.log('❌ Backend responded with error:', response.status);
        }

      } catch (error) {
        console.error('❌ Backend connection failed:', error.message);
        setBackendStatus('disconnected');

      }
    }
    if (backendUrl) {
      checkBackend()
    }
  }, [backendUrl])

  const handleFile: (name: string, parentPath: string | null) => void = (name, parentPath) => {
    const extension = getFileExtension(name);
    console.log("Extension is: ", extension)
    setItems(prevTree => addFile(prevTree, parentPath, name, extension));

    const filePath = parentPath ? `${parentPath}/${name}` : name;
    ensureModelForFile(filePath, '', getMonacoLanguage(getFileExtension(name)));
    setTimeout(() => {
      onFileSelect(filePath);
    }, 100);
  }

  const handleFolder: (name: string, parentPath: string | null) => void = (name, parentPath) => {
    setItems(prevTree => addFolder(prevTree, parentPath, name))
  }

  const handleDeleteFile = (filePath: string) => {
    setItems(prevItems => prevItems.filter((file) => file.path !== filePath))
    if (activeFile === filePath) {
      onTabClose(filePath);
    }
    disposeModel(filePath);
  }

  const handleRunCode = () => {
    setConsoleOutput([])
  }

  const toggleAI = () => {
    setOpenAIConfig(prev => ({ ...prev, enabled: !prev.enabled }))
  }

  const updateAIConfig = (updates: Partial<OpenAICompletionConfig>) => {
    setOpenAIConfig(prev => ({ ...prev, ...updates }))
  }

  const getStatusColor = () => {
    switch (backendStatus) {
      // case 'checking': return 'bg-orange-600';
      case 'connected': return 'bg-green-600';
      case 'disconnected': return 'bg-red-600';
      default: return 'bg-yellow-600'
    }
  }
  const getStatusText = () => {
    switch (backendStatus) {
      case 'connected': return "AI Backend Connected";
      case 'disconnected': return "AI Backend Disconnected"
      default: return "Checking AI Backend"
    }
  }

  return (
    <div className="flex flex-col h-screen bg-[#1e1e1e]">
      <div className="bg-[#2d2d30] border-b border-gray-600 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded text-xs text-white ${getStatusColor()}`}>
              {getStatusText()}
            </div>

            {backendStatus === 'connected' && (
              <>
                <button
                  onClick={toggleAI}
                  className={`px-3 py-1 text-xs rounded transition-colors ${openAIConfig.enabled
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                >
                  🤖 AI {openAIConfig.enabled ? 'ON' : 'OFF'}
                </button>

                {openAIConfig.enabled && (
                  <div className="flex items-center gap-2 text-xs text-gray-300">
                    <select
                      value={openAIConfig.model}
                      onChange={(e) => updateAIConfig({ model: e.target.value })}
                      className="bg-gray-700 text-white px-2 py-1 rounded text-xs"
                    >
                      <option value="gpt-4o-mini-2024-07-18">GPT-4o Mini</option>
                      <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                      <option value="gpt-4">GPT-4</option>
                    </select>

                    <input
                      type="range"
                      min="50"
                      max="200"
                      value={openAIConfig.maxTokens}
                      onChange={(e) => updateAIConfig({ maxTokens: parseInt(e.target.value) })}
                      className="w-16"
                    />
                    <span>Tokens: {openAIConfig.maxTokens}</span>
                  </div>
                )}
              </>
            )}
          </div>

          {backendStatus === 'disconnected' && (
            <div className="text-xs text-red-300">
              ⚠️ Check if backend server is running at {backendUrl}
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Files Panel */}

          <div>
            {sidebarOpen && (
              <Sidebar
                items={items}
                className={cn(
                  "transition-all duration-200",
                  sidebarOpen ? "w-64 min-w-64" : "w-0 min-w-0 overflow-hidden"
                )}
                activeFilePath={activeFile}
                onFileSelect={onFileSelect}
                onAddFile={handleFile}
                onAddFolder={handleFolder}
                onDeleteItem={handleDeleteFile}
              />
            )}
          </div>

          <ResizableHandle withHandle />

          {/* Editor Panel */}
          <ResizablePanel defaultSize={40} minSize={20}>
            <div className="h-full border-r border-gray-700 flex flex-col">
              <CodeEditor
                items={items}
                activeFile={activeFile}
                openTabs={openTabs}
                onFileChange={onFileChange}
                onTabSelect={onFileSelect}
                onTabClose={onTabClose}
                loadingFiles={loadingFiles}
                onCursorPosition={onCursorPosition}
                openAIConfigs={openAIConfig}
                enableAICompletions={!!openAIConfig.enabled && backendStatus === 'connected'}
              />
              {/* <CodeEditor
                items={items}
                activeFile={activeFile}
                openTabs={openTabs}
                onFileChange={onFileChange}
                onTabSelect={onFileSelect}
                onTabClose={onTabClose}
                loadingFiles={loadingFiles}
                onCursorPosition={onCursorPosition}
                
              /> */}
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle>
            <div className="w-1 h-full flex items-center justify-center">
              <button
                onClick={() => setPreviewCollapsed(!PreviewCollapsed)}
                className="absolute z-10 bg-[#252526] hover:bg-[#37373d] rounded-full p-1 shadow-md"
              >
                {PreviewCollapsed ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
              </button>
            </div>
          </ResizableHandle>

          {/* Preview Panel */}

        </ResizablePanelGroup>
      </div>
    </div>
  )
}
