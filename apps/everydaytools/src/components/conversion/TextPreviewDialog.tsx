import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import CodeWorkspace from '@/components/ui/code-workspace';
import { cn } from '@/lib/utils';

export interface TextPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filename: string;
  text: string;
  onDownload?: () => void;
  copyLabel?: string;
  copiedLabel?: string;
  downloadLabel?: string;
  formatTag?: string;
}

export const TextPreviewDialog: React.FC<TextPreviewDialogProps> = ({
  open,
  onOpenChange,
  filename,
  text,
  onDownload,
  downloadLabel,
  formatTag,
}) => {
  const [isMaximized, setIsMaximized] = useState(false);

  // Infer format from filename or formatTag
  const format = useMemo(() => {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.json')) return 'json';
    if (lower.endsWith('.csv')) return 'csv';
    if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
    if (lower.endsWith('.md') || lower.endsWith('.markdown')) return 'markdown';
    if (lower.endsWith('.xml')) return 'xml';
    if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'yaml';
    if (formatTag?.toLowerCase().includes('json')) return 'json';
    if (formatTag?.toLowerCase().includes('csv')) return 'csv';
    if (formatTag?.toLowerCase().includes('html')) return 'html';
    if (formatTag?.toLowerCase().includes('markdown')) return 'markdown';
    return 'txt';
  }, [filename, formatTag]);

  // Reset maximized state when closed
  useEffect(() => {
    if (!open) {
      setIsMaximized(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onEscapeKeyDown={(e) => {
          if (isMaximized) {
            e.preventDefault();
            setIsMaximized(false);
          }
        }}
        className={cn(
          'flex flex-col p-5 sm:p-6 gap-4 border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-950 shadow-2xl transition-[max-width,max-height,border-radius,padding] duration-200 overflow-hidden',
          isMaximized
            ? '!fixed !inset-0 !left-0 !top-0 !translate-x-0 !translate-y-0 !w-screen !h-[100dvh] !max-w-none !max-h-none !rounded-none z-50'
            : 'w-[94vw] max-w-4xl h-[85vh] max-h-[85vh] rounded-2xl'
        )}
      >
        <DialogHeader className="space-y-1 shrink-0">
          <DialogTitle className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100 truncate pr-8">
            {filename}
          </DialogTitle>
          <DialogDescription className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
            Aperçu haute fidélité du fichier généré
          </DialogDescription>
        </DialogHeader>

        {/* Embedded Full-Featured CodeWorkspace in Read-Only Preview Mode */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <CodeWorkspace
            mode="preview"
            value={text}
            format={format}
            formatLabel={formatTag}
            downloadFilename={filename}
            onDownload={onDownload}
            isFullscreen={isMaximized}
            onToggleFullscreen={setIsMaximized}
            disablePortal={true}
            minHeight="100%"
            maxHeight="100%"
            className="flex-1 h-full min-h-0"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TextPreviewDialog;
