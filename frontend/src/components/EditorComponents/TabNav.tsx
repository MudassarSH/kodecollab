
import React from 'react';
import { cn } from "@/lib/utils";
import {FileIcon} from '@/components/Editor/file-and-folder-system/icons-function/get-File-Icon';

type Tab = {
  id: string;
  label: string;
  isActive?: boolean;
  closeIcon?: React.ReactNode;
};

type TabNavProps = {
  tabs: Tab[];
  onTabClick: (id: string) => void;
  className?: string;
};

const TabNav: React.FC<TabNavProps> = ({ tabs, onTabClick, className }) => {
  return (
    <div className={cn("flex border-b border-cs-border", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={cn(
            "px-4 py-2 flex items-center gap-2 text-sm relative border-r border-cs-border",
            tab.isActive 
              ? "bg-cs-tab-active text-cs-text" 
              : "bg-cs-tab-inactive text-cs-text-muted hover:text-cs-text"
          )}
          onClick={() => onTabClick(tab.id)}
        >
          <FileIcon fileName={tab.label}/>
          <span>{tab.label}</span>
          {tab.closeIcon}
          {tab.isActive && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cs-accent" />
          )}
        </button>
      ))}
    </div>
  );
};

export default TabNav;
