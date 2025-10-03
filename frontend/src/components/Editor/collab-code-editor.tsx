import * as monaco from 'monaco-editor'
import { FileData, FileSystemNode } from "../EditorComponents/EditorTypes"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, X } from "lucide-react"
import { getFileExtension, getMonacoLanguage } from "./file-and-folder-system/FileExtension"
import { useCallback, useEffect, useRef, useState } from "react"
import { ensureModelForFile, toFileUri, updateModelOnChange } from "./vfs-auto-import"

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
}

export default function CodeEditorCollab({
  items,
  activeFile,
  openTabs,
  onFileChange,
  onTabSelect,
  onTabClose,
  loadingFiles,
  onCursorPosition,
  onEditorMount
}: CodeEditorProps) {

  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentFileRef = useRef<string | null>(null);
  const suppressLocalEventRef = useRef(false);
  const latestCursorPos = useRef<typeof onCursorPosition>();
  const [editorReady, setEditorReady] = useState(false)
  useEffect(() => { latestCursorPos.current = onCursorPosition }, [onCursorPosition])

  const findNodeByPath = useCallback((tree: FileSystemNode[], path: string): FileSystemNode | null => {
    for (const node of tree) {
      if (node.path === path) return node;
      if (node.isFolder) {
        const found = findNodeByPath(node.children, path);
        if (found) return found;
      }
    }
    return null;
  }, []);

  const activeFileData = activeFile ? findNodeByPath(items, activeFile) : null;
  const isLoading = activeFile ? loadingFiles.has(activeFile) : false;



  useEffect(() => {
    if (!containerRef.current) return;
    if (editorRef.current) {
      editorRef.current.layout();
      return
    };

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
    });

    editorRef.current = editor;


    let cursorTimeOut: NodeJS.Timeout
    const dsp1 = editor.onDidChangeCursorPosition((e) => {
      if (cursorTimeOut) clearTimeout(cursorTimeOut);
      cursorTimeOut = setTimeout(() => {
        latestCursorPos.current?.({
          line: e.position.lineNumber,
          column: e.position.column,
        })
      }, 200)
    });

    const dsp2 = editor.onDidChangeCursorSelection((e) => {
      if (cursorTimeOut) clearTimeout(cursorTimeOut);
      cursorTimeOut = setTimeout(() => {
        latestCursorPos.current?.({
          line: e.selection.startLineNumber,
          column: e.selection.startColumn
        })
      })
    });
    // }

    console.log('Container ref set:', !!containerRef.current)
    onEditorMount?.(editor);
    setEditorReady(true);

    queueMicrotask(() => editor.layout())

    setTimeout(() => {
      editor.layout()
    }, 200);

    return () => {
      console.log('[CodeEditorCollab] Cleanup: disposing editor.');
      if (cursorTimeOut) clearTimeout(cursorTimeOut);
      if (editorRef.current) {
        dsp1.dispose()
        dsp2.dispose();
        editorRef.current.dispose()
        editorRef.current = null;
        setEditorReady(false)
      }
    }
  }, []);






  useEffect(() => {
    const editor = editorRef.current;
    if (!editorRef.current) return;
    if (!activeFile || !activeFileData || activeFileData.isFolder) return;
    console.log('UseEffect [CodeEditorCollab] Creating new model for:', activeFile);

    const lang = getMonacoLanguage(getFileExtension(activeFile));
    const uri = toFileUri(activeFile);
    let model = monaco.editor.getModel(uri)

    if (!model) {
      const content = (activeFileData as FileData)?.content || '';
      console.log('[CodeEditorCollab] Creating new model for:', activeFile, 'content length:', content.length);
      model = ensureModelForFile(activeFile, content, lang)
    } else {
      console.log('[CodeEditorCollab] Using existing model for:', activeFile, 'content length:', model.getValueLength());
      monaco.editor.setModelLanguage(model, lang)
    }
    if (editorRef.current.getModel() !== model) {
      console.log('[CodeEditorCollab] Setting model in editor');
      editorRef.current.setModel(model)
    };


    currentFileRef.current = activeFile;

    //If the model updated if the content got externally like fetched the file from the server later
    const existingVal = model.getValue();
    const sourceVal = (activeFileData as FileData)?.content || '';
    if (existingVal !== sourceVal && sourceVal && existingVal.length === 0) {
      console.log('[CodeEditorCollab] Setting initial content from file system');
      suppressLocalEventRef.current = true;
      model.setValue(sourceVal);
      suppressLocalEventRef.current = false;
    }

    setTimeout(() => {
      if (editorRef.current === editor) editor.layout()
    }, 200);
  }, [activeFile, activeFileData])

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !activeFile || !editorReady) return;
    const sub = editor.onDidChangeModelContent(() => {
      if (suppressLocalEventRef.current) return;
      const filePath = currentFileRef.current;
      if (!filePath) return;
      const model = editor.getModel();
      if (!model) return;

      if ((model as any)._yApplyingRemote) return;

      const newVal = model.getValue();
      if ((model as any)._yCollab) {
        onFileChange(filePath, newVal)
      }
    });

    return () => {
      sub.dispose()
    }
  }, [onFileChange, activeFile, editorReady])

  useEffect(() => {
    if (editorRef?.current) {
      setTimeout(() => {
        editorRef.current?.layout()
      }, 100);
    }
  }, [openTabs])

  useEffect(() => {
    if (!containerRef.current || !editorRef.current) return;
    const ro = new ResizeObserver(() => editorRef.current?.layout());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);


  return (
    <div className="flex flex-col h-full">
      {openTabs.length > 0 && (
        <div className="border-b border-gray-700 flex-shrink-0">
          <Tabs value={activeFile} className="w-full">
            <TabsList className="bg-[#252526] w-full justify-start overflow-x-auto">
              {openTabs.map((filePath) => {
                const file = findNodeByPath(items, filePath);
                if (!file) return null;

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
                        e.stopPropagation();
                        onTabClose(filePath);
                      }}
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
      )}

      <div className="flex-1 relative min-h-0" style={{ height: 'calc(100% - 0px)' }}>
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
          style={{
            minHeight: '200px',
            display: editorReady ? 'block' : 'none'
          }}
        />

        {isLoading && (
          <div className="flex items-center justify-center h-full absolute inset-0 bg-[#1e1e1e] z-10">
            <Loader2 className="animate-spin" />
            <span className="ml-2">Loading file content...</span>
          </div>
        )}

        {!activeFile && editorReady && (
          <div className="flex items-center justify-center h-full bg-[#1e1e1e] text-gray-400 absolute inset-0 z-10">
            Select a file to start editing
          </div>
        )}

        {activeFile && activeFileData && activeFileData.isFolder && editorReady && (
          <div className="flex items-center justify-center h-full text-gray-400 absolute inset-0 z-10">
            Cannot edit a folder
          </div>
        )}

        {!editorReady && (
          <div className="flex items-center justify-center h-full text-gray-400 absolute inset-0">
            Initializing editor...
          </div>
        )}
      </div>
    </div>
  );
}
