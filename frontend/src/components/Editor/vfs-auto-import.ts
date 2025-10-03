import * as monaco from 'monaco-editor';
import { FileData, FileSystemNode } from '../EditorComponents/EditorTypes';
import { getFileExtension, getMonacoLanguage } from './file-and-folder-system/FileExtension';

const ROOT = '/';

export function hydrateMonacoModels(tree: FileSystemNode[]) {
    const tsDefault = (monaco.languages.typescript).typescriptDefaults;
    tsDefault.setCompilerOptions({
        allowJs: true,
        checkJs: true,
        target: monaco.languages.typescript.ScriptTarget.ES2020,
        module: monaco.languages.typescript.ModuleKind.ESNext,
        moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
        allowTsExtensions: true,
        noEmit: true,
        baseUrl: ".",
        paths: { '*': ['*'] },
        jsx: 4,
        allowNonTsExtensions: true,
    })

    tsDefault.setEagerModelSync(true);

    walk(tree, node => {
        if (node.isFolder) return;
        const uri = toFileUri(node.path);
        if (!monaco.editor.getModel(uri)) {
            monaco.editor.createModel(
                (node as FileData).content ?? '',
                getMonacoLanguage(getFileExtension(node?.name)),
                uri
            )
        }
    });
}

export function toFileUri(path: string) {
    return monaco.Uri.file('/' + path.replace(/^\/|\/$/g, ''));
}


export function ensureModelForFile(path: string, content: string = '', language: string = 'javascript') {
    const uri = toFileUri(path)
    return (
        monaco.editor.getModel(uri) ??
        monaco.editor.createModel(content, language, uri)
    )
}

export function updateModelOnChange(path: string, newContent: string) {
    const uri = toFileUri(path);
    const model = monaco.editor.getModel(uri);
    if (!model) return;
    const current = model.getValue();
    if (current === newContent) return;
    model.setValue(newContent)
}

export function disposeModel(path: string) {
    monaco.editor.getModel(toFileUri(path)).dispose()
}


function walk(tree: FileSystemNode[], fn: (n: FileSystemNode) => void) {
    tree.forEach(node => {
        fn(node);
        if (node.isFolder) walk(node.children, fn)
    })
}