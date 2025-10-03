
import React from 'react';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Menu, PanelLeft, Save } from "lucide-react";
import { ProjectEndpoint } from '@/endpoints/project.endpoints';
import { Link } from 'react-router-dom';

type HeaderProps = {
  className?: string;
  projectName: string | '';
  onToggleSidebar?: () => void;
  onSave: () => void;
};

const Header: React.FC<HeaderProps> = ({ className, onToggleSidebar, onSave, projectName }) => {
  // const {projects} = ProjectEndpoint();
  return (
    <header className={cn("h-12 bg-cs-sidebar border-b border-cs-border flex items-center px-3", className)}>
      <div className="flex items-center">
        <div className="ml-3 text-cs-text font-bold">
          <Link
            to={"/"}
          >
            CodeSandbox
          </Link>
        </div>
      </div>

      <div className="flex-1 flex justify-center">
        <div className="bg-cs-bg rounded px-3 py-1 text-sm text-cs-text-muted">
          {projectName}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="text-cs-text-muted hover:text-cs-text flex items-center gap-2"
          onClick={onSave}
        >
          <Save size={16} />
          <span>Save Project</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-cs-text-muted hover:text-cs-text"
        >
          <Menu size={18} />
        </Button>
      </div>
    </header>
  );
};

export default Header;
