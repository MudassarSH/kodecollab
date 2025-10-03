import { getExtensionIcon } from "./extension-icons";
import { getFileExtension } from "../FileExtension";

export function FileIcon({ fileName, className }: { fileName: string, className?: string }) {
    const ext = getFileExtension(fileName);
    const iconCode = getExtensionIcon(ext);

    return (
        <i className={iconCode} style={{ fontSize: '20px', borderRadius: '6px' }} />
    )
}