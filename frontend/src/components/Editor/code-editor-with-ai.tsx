import * as monaco from 'monaco-editor'
import { FileData, FileSystemNode } from "../EditorComponents/EditorTypes"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Settings, X } from "lucide-react"
import { getFileExtension, getMonacoLanguage } from "./file-and-folder-system/FileExtension"
import { useCallback, useEffect, useRef, useState } from "react"
import { toFileUri } from "./vfs-auto-import"
import { OpenAICompletionConfig, useOpenAICompletion } from './ai-completion/openai-completion'
interface CodeEditorProps {
  items: FileSystemNode[]
  activeFile: string
  openTabs: string[]
  onFileChange: (fileId: string, content: string) => void
  onTabSelect: (fileId: string) => void
  onTabClose: (fileId: string) => void;
  loadingFiles: Set<string>;
  onCursorPosition?: (position: { line: number, column: number }) => void;
  onEditorMount?: (editor: monaco.editor.IStandaloneCodeEditor) => void;
  openAIConfigs?: OpenAICompletionConfig;
  enableAICompletions?: boolean;
}


const modelCache = new Map<string, monaco.editor.ITextModel>();
const findNodeByPath = (tree: FileSystemNode[], path: string): FileSystemNode | null => {
  for (const node of tree) {
    if (node.path === path) return node;
    if (node.isFolder) {
      const found = findNodeByPath(node.children, path);
      if (found) return found;
    }
  }
  return null;
};

export default function CodeEditor({
  items,
  activeFile,
  openTabs,
  onFileChange,
  onTabSelect,
  onTabClose,
  loadingFiles,
  onCursorPosition,
  onEditorMount,
  openAIConfigs,
  enableAICompletions = false
}: CodeEditorProps) {

  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const suppressLocalEventRef = useRef(false);
  const latestCursorPos = useRef<typeof onCursorPosition>();
  useEffect(() => { latestCursorPos.current = onCursorPosition }, [onCursorPosition])


  const [editorMounted, setEditorMounted] = useState(false)
  // const [aiCompletionEnable, setAiCompletionEnable] = useState(enableAICompletions)
  const [showSettings, setShowSettings] = useState(false)

  const aiConfig = openAIConfigs ? {
    ...openAIConfigs,
    enabled: enableAICompletions
  } : undefined;
  const { provider: completionProvider, updateConfig } = useOpenAICompletion(aiConfig || { enabled: false });

  useEffect(() => {
    if (updateConfig && openAIConfigs) {
      updateConfig({ enabled: enableAICompletions });
    }
  }, [enableAICompletions, updateConfig, openAIConfigs]);

  useEffect(() => {
    if (!containerRef.current || editorRef.current) return;

    const editor = monaco.editor.create(containerRef.current, {
      theme: 'vs-dark',
      minimap: { enabled: true },
      fontSize: 14,
      wordWrap: 'on',
      wordWrapColumn: 80,
      wordWrapBreakAfterCharacters: '\t})]?|/&,;¿°′″‴′′′′‴‴‴‴',
      wordWrapBreakBeforeCharacters: `([{'"〈《「『【〔（［｛｢£¥$€£¥$€`,
      lineNumbers: 'on',
      scrollBeyondLastLine: false,
      scrollbar: {
        vertical: 'visible',
        horizontal: 'visible',
        verticalScrollbarSize: 12,
        horizontalScrollbarSize: 12,
      },
      overviewRulerLanes: 0,
      quickSuggestions: {
        other: true,
        comments: true,
        strings: true
      },
      suggestOnTriggerCharacters: true,
      acceptSuggestionOnCommitCharacter: true,
      acceptSuggestionOnEnter: 'on',
      wordBasedSuggestions: 'currentDocument',
      suggestSelection: 'first',
      tabCompletion: 'on'
    });

    editorRef.current = editor;
    console.log("Monaco Editor initialized.");
    setEditorMounted(true);
    onEditorMount?.(editor);

    const subContent = editor.onDidChangeModelContent(() => {
      if (suppressLocalEventRef.current) return;
      const model = editor.getModel();
      if (!model) return;
      const filePath = model.uri.path.startsWith('/') ? model.uri.path.slice(1) : model.uri.path
      onFileChange(filePath, model.getValue())
    });
    let cursorTimer: NodeJS.Timeout;
    const fireCursor = (line: number, column: number) => {
      if (!latestCursorPos.current) return
      latestCursorPos.current({ line, column })
    }
    const subPos = editor.onDidChangeCursorPosition(e => {
      clearTimeout(cursorTimer)
      cursorTimer = setTimeout(() => fireCursor(e.position.lineNumber, e.position.column), 120)
    })
    const subSel = editor.onDidChangeCursorSelection(e => {
      clearTimeout(cursorTimer)
      cursorTimer = setTimeout(() => fireCursor(e.selection.startLineNumber, e.selection.startColumn), 120)
    })



    const ro = new ResizeObserver(() => {
      if (!editorRef.current || !containerRef.current) return
      editorRef.current.layout()
    })

    ro.observe(containerRef.current)
    setTimeout(() => {
      editor.layout()
    }, 200);

    return () => {
      clearTimeout(cursorTimer);
      if (editorRef.current) {
        subPos.dispose();
        subSel.dispose();
        ro.disconnect()
        editorRef.current.dispose();
        editorRef.current = null;
        setEditorMounted(false)
      }
    }
  }, []);

  useEffect(() => {
    if (!editorRef.current || !editorMounted) {
      console.log("[USEFFECT]Editor not ready:", {
        editorExists: !!editorRef.current,
        editorMounted,
        activeFile
      });
      return
    };
    const activeFileData = findNodeByPath(items, activeFile);
    const isLoading = loadingFiles.has(activeFile);
    if (!activeFileData || activeFileData.isFolder) return

    const uri = toFileUri(activeFile);

    const content = (activeFileData as FileData)?.content || '';
    const language = getMonacoLanguage(getFileExtension(activeFile))


    let model = monaco.editor.getModel(uri);
    if (!model) {
      model = monaco.editor.createModel(content, language, uri)
      modelCache.set(activeFile, model);
      console.log("New Model created for:", activeFile);
    } else {
      const currentModelContent = model.getValue();
      if (currentModelContent !== content) {
        suppressLocalEventRef.current = true;
        model.pushEditOperations(
          [],
          [{ range: model.getFullModelRange(), text: content }],
          () => null
        )
        suppressLocalEventRef.current = false;
        // model.setValue(content);
        console.log("Model content updated for:", activeFile);
      };
    }

    if (editorRef.current.getModel() !== model) editorRef.current.setModel(model);

    requestAnimationFrame(() => editorRef.current?.layout())
    // }, 200)
  }, [activeFile, items, editorMounted])

  useEffect(() => {
    if (!editorMounted || !editorRef.current) return
    setTimeout(() => editorRef.current?.layout(), 80)
  }, [openTabs, editorMounted])

  const activeFileData = activeFile ? findNodeByPath(items, activeFile) : null;
  const isLoading = activeFile ? loadingFiles.has(activeFile) : false;


  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-gray-700">
        <div className='flex items-center justify-between'>

          <Tabs value={activeFile} className="w-full">
            <TabsList className="bg-[#252526] w-full justify-start overflow-x-auto">
              {openTabs.map((filePath) => {
                const file = findNodeByPath(items, filePath)
                if (!file) return null

                return (
                  <div key={filePath} className="flex items-center relative group">
                    <TabsTrigger
                      value={filePath}
                      key={filePath}
                      onClick={() => onTabSelect(filePath)}
                      className={`px-4 pr-7 py-2 text-sm flex items-center gap-2 ${activeFile === filePath ? "bg-[#1e1e1e] text-white" : "text-gray-400"
                        }`}
                    >
                      {loadingFiles.has(filePath) && <Loader2 size={15} className="animate-spin" />}
                      {file.name}
                    </TabsTrigger>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onTabClose(filePath)
                      }}
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )
              })}
            </TabsList>
          </Tabs>
          {openAIConfigs?.backendUrl && enableAICompletions && (
            <div className="flex items-center gap-2 px-3">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="text-gray-400 hover:text-white"
                title="AI Settings"
              >
                <Settings size={16} />
              </button>
            </div>
          )}
        </div>
        {/* AI Settings Panel */}
        {showSettings && openAIConfigs?.backendUrl && enableAICompletions && (
          <div className="bg-[#2d2d30] p-3 border-t border-gray-600">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-300">AI Model: {openAIConfigs.model || 'gpt-4o-mini-2024-07-18'}</span>
              <span className="text-gray-300">Max Tokens: {openAIConfigs.maxTokens || 100}</span>
              <span className="text-gray-300">Temperature: {openAIConfigs.temperature || 0.1}</span>
              <span className={`px-2 py-1 rounded text-xs ${completionProvider && enableAICompletions ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                }`}>
                {completionProvider && enableAICompletions ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 relative min-h-0">
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
          style={{
            minHeight: '200px',
            display: editorMounted ? 'block' : 'none'
          }}
        />

        {isLoading && (
          <div className="flex items-center justify-center h-full absolute inset-0 bg-[#1e1e1e] z-10">
            <Loader2 className="animate-spin" />
            <span className="ml-2">Loading file content...</span>
          </div>
        )}

        {!activeFile && editorMounted && (
          <div className="flex items-center justify-center h-full bg-[#1e1e1e] text-gray-400 absolute inset-0 z-10">
            Select a file to start editing
            {openAIConfigs?.backendUrl && (
              <div className="mt-2 text-xs">
                🤖 AI Code Completion {enableAICompletions ? 'Enabled' : 'Disabled'}
              </div>
            )}
          </div>
        )}

        {activeFile && activeFileData && activeFileData.isFolder && editorMounted && (
          <div className="flex items-center justify-center h-full text-gray-400 absolute inset-0 z-10">
            Cannot edit a folder
          </div>
        )}

        {!editorMounted && (
          <div className="flex items-center justify-center h-full text-gray-400 absolute inset-0">
            Initializing editor...
          </div>
        )}
      </div>
    </div>
  )
}
