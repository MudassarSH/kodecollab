export type FileData = {
    path: string
    name: string
    content: string;
    extension?: string | null;
    parentPath: string | null;
    isFolder: false;
}

export type FolderData = {
    path: string;
    name: string;
    parentPath: string;
    isFolder:  true;
    children: FileSystemNode[];
}

export type FileSystemNode = FileData | FolderData;