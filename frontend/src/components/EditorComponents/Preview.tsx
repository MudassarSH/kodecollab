
import React, { useEffect, useState } from 'react';
import { cn } from "@/lib/utils";
import TabNav from './TabNav';
import { ArrowLeft, ArrowRight, Loader2, RefreshCcw, X } from 'lucide-react';
import { Button } from '../ui/button';
import XTerminal from '../Terminal/components/Terminal';

type PreviewProps = {
  className?: string;
  onClose?: () => void;
  projectName: string;
  projectLanguage: string;
};

const Preview: React.FC<PreviewProps> = ({ className, onClose, projectName, projectLanguage }) => {
  const tabs = [
    { id: 'terminal', label: 'Terminal', isActive: true }
  ];
  const [pageLoaded, setPageLoaded] = useState(false)


  useEffect(() => {
    if (document.readyState === 'complete') {
      setPageLoaded(true)
    } else {
      const handleload = () => setPageLoaded(true);
      window.addEventListener('load', handleload);
      return () => window.removeEventListener('load', handleload)
    }
  }, [])

  return (
    <div className={cn("flex flex-col  h-full", className)}>
      <div className="flex items-center bg-cs-tab-active border-b border-cs-border">
        <TabNav
          tabs={tabs}
          onTabClick={() => { }}
          className="flex-1"
        />
        <div className="flex items-center px-2 gap-1">
          <button className="p-1 text-cs-text-muted hover:text-cs-text">
            <ArrowLeft size={16} />
          </button>
          <button className="p-1 text-cs-text-muted hover:text-cs-text">
            <ArrowRight size={16} />
          </button>
          <button className="p-1 text-cs-text-muted hover:text-cs-text">
            <RefreshCcw size={16} />
          </button>
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-7 w-7 p-1 text-cs-text-muted hover:text-cs-text hover:bg-red-500/10"
            >
              <X size={16} />
            </Button>
          )}
        </div>
      </div>
      <div className="flex-1 ">
        {pageLoaded ? (
          <XTerminal
            projectName={projectName}
            projectLanguage={projectLanguage}
          />
        ) : (
          <div className='w-100 flex flex-col items-center justify-center bg-[#23272e] text-white'>
            <Loader2 size={15} className='animate-spin' />
            <div>Loading The terminal</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Preview;
