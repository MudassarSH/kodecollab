
import React from 'react';
import { cn } from "@/lib/utils";

type FileIconProps = {
  filename: string;
  className?: string;
};

const FileIcon: React.FC<FileIconProps> = ({ filename, className }) => {
  const getIconClass = () => {
    const extension = filename.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'html':
        return 'text-orange-400';
      case 'css':
        return 'text-blue-400';
      case 'js':
      case 'mjs':
        return 'text-yellow-300';
      case 'json':
        return 'text-yellow-200';
      case 'ts':
      case 'tsx':
        return 'text-blue-500';
      case 'md':
        return 'text-gray-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className={cn("w-4 h-4 flex items-center justify-center", getIconClass(), className)}>
      {filename.includes('.') ? (
        <span className="text-xs">&#xf41a;</span>
      ) : (
        <span className="text-xs">&#xf41b;</span>
      )}
    </div>
  );
};

export default FileIcon;
