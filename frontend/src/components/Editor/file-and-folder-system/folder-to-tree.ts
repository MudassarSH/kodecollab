import { FileData, FileSystemNode, FolderData } from "@/components/EditorComponents/EditorTypes";


function isFolder(node: FileSystemNode): node is FolderData {
    return node.isFolder;
}

interface ApiResponseNode {
    name: string;
    type: 'file' | "folder";
    path: string;
    children: ApiResponseNode[]
}

interface SaveFileRequest{
    filePath: string;
    content: string;
    isFolder: boolean;
}

export function addFolder(tree: FileSystemNode[], parentPath: string | null, folderName: string): FileSystemNode[] {
    const folderPath = parentPath ? `${parentPath}/${folderName}` : folderName;
    if (parentPath === null) {
        const newFolder: FolderData = {
            path: folderPath,
            name: folderName,
            children: [],
            parentPath: null,
            isFolder: true
        };
        return [...tree, newFolder];
    }
    return tree.map(node => {
        if (isFolder(node)) {
            if (node.path === parentPath) {
                const newFolder: FolderData = {
                    path: folderPath,
                    name: folderName,
                    children: [],
                    parentPath: node.path,
                    isFolder: true
                };
                return {
                    ...node,
                    children: [...node.children, newFolder]
                };
            } else {
                return {
                    ...node,
                    children: addFolder(node.children, parentPath, folderName)
                }
            }
        };
        return node;
    })
}

export function addFile(
    tree: FileSystemNode[],
    parentPath: string | null,
    fileName: string,
    extension?: string,
): FileSystemNode[] {
    const fullFileName = extension && !fileName.endsWith(extension) ? `${fileName}.${extension}` : fileName;

    const filePath = parentPath ? `${parentPath}/${fullFileName}` : fullFileName;
    if (parentPath === null) {
        const newFile: FileData = {
            path: filePath,
            name: extension && !fileName.endsWith(extension) ? `${fileName}.${extension}` : fileName,
            content: '',
            parentPath: null,
            isFolder: false,
        };
        return [...tree, newFile];
    }
    return tree.map(node => {
        if (isFolder(node)) {
            if (node.path === parentPath) {
                const newFile: FileData = {
                    path: filePath,
                    name: extension && !fileName.endsWith(extension) ? `${fileName}.${extension}` : fileName,
                    content: '',
                    parentPath: node.path,
                    isFolder: false,
                };
                return {
                    ...node,
                    children: [...node.children, newFile]
                }
            } else {
                return {
                    ...node,
                    children: addFile(node.children, parentPath, fileName, extension)
                };
            }
        }
        return node;
    });
}

export function treeToFileSystem(
    apiNode: ApiResponseNode[],
    parentPath: string | null = null
): FileSystemNode[] {
    return apiNode.map((node) => {
        if (node.type === 'folder') {
            const folderNode: FolderData = {
                path: node.path,
                name: node.name,
                parentPath: parentPath,
                isFolder: true,
                children: node.children ? treeToFileSystem(node.children, node.path) : [],
            }
            return folderNode
        } else {
            const fileNode: FileData = {
                path: node.path,
                name: node.name,
                content: '',
                parentPath: parentPath,
                isFolder: false
            }
            return fileNode
        }
    })
}