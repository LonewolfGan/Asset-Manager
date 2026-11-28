import React from 'react';
import {
  FileText,
  FolderOpen,
  X,
  Type,
  Download,
  FileJson,
  BarChart2,
  ChevronDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { ActionTooltip } from '@/components/ui/tooltip';
import { CaseTransformButtonGroup, type CaseTransformType } from '@workspace/ui/controls';
import { formatFileSize } from '@/lib/word-counter-export-logic';

interface WordCounterCommandBarProps {
  loadedFile: { name: string; size: number } | null;
  text: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  isFr: boolean;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDetachFile: () => void;
  onTransformCase: (mode: CaseTransformType | 'sentence' | 'slug') => void;
  onClear?: () => void;
  onDownloadTxt: () => void;
  onCopyReport: () => void;
  onExportJson: () => void;
  onCopyText?: () => void;
  undoStackLength?: number;
  redoStackLength?: number;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const WordCounterCommandBar: React.FC<WordCounterCommandBarProps> = ({
  loadedFile,
  text,
  fileInputRef,
  isFr,
  onFileUpload,
  onDetachFile,
  onTransformCase,
  onDownloadTxt,
  onCopyReport,
  onExportJson,
}) => {
  return (
    <div className="h-13 sm:h-14 px-3 sm:px-6 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-900/40 flex items-center justify-between gap-2 overflow-hidden">
      {/* Gauche : Document & Importation */}
      <div className="flex items-center gap-2 min-w-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.markdown,text/plain"
          onChange={onFileUpload}
          className="hidden"
        />
        {!loadedFile ? (
          <ActionTooltip
            label={
              isFr
                ? 'Prend en charge les fichiers .txt, .md, .markdown'
                : 'Supports .txt, .md, .markdown files'
            }
            side="bottom"
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="group flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3.5 text-xs font-medium rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors duration-150 active:scale-[0.98] cursor-pointer shrink-0"
            >
              <FolderOpen className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors" />
              <span>{isFr ? 'Importer' : 'Import'}</span>
              <span className="hidden sm:inline">{isFr ? ' un document' : ' document'}</span>
              <span className="hidden md:inline-flex text-[10px] font-mono text-zinc-400 dark:text-zinc-500 bg-zinc-200/60 dark:bg-zinc-700/60 px-1.5 py-0.5 rounded">
                .txt, .md
              </span>
            </button>
          </ActionTooltip>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2 h-9 px-2 sm:px-3 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 text-xs min-w-0">
            <FileText className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span className="font-mono text-zinc-900 dark:text-zinc-100 font-medium truncate max-w-[90px] sm:max-w-[200px]">
              {loadedFile.name}
            </span>
            <span className="hidden sm:inline text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
              ({formatFileSize(loadedFile.size, isFr)})
            </span>
            <ActionTooltip label={isFr ? 'Détacher le document' : 'Detach document'} side="top">
              <button
                type="button"
                onClick={onDetachFile}
                className="ml-0.5 p-0.5 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </ActionTooltip>
          </div>
        )}
      </div>

      {/* Droite : Casse -> Télécharger */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
        {/* Menu Conversion de Casse */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              data-testid="case-transform-trigger"
              disabled={!text}
              className="flex items-center gap-1 sm:gap-1.5 h-9 px-2.5 sm:px-3 text-xs font-medium rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Type className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden xs:inline sm:inline">{isFr ? 'Casse' : 'Case'}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto max-w-xs p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 shadow-xl">
            <CaseTransformButtonGroup
              onSelectCase={(type) => onTransformCase(type)}
              label={isFr ? 'Transformer la casse' : 'Transform case'}
              isFr={isFr}
              disabled={!text}
            />
          </PopoverContent>
        </Popover>

        {/* Bouton Télécharger signature orange avec menu d'exportations pertinentes */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              disabled={!text}
              className="flex items-center gap-1 sm:gap-1.5 h-9 px-2.5 sm:px-3.5 text-xs font-semibold rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-colors duration-150 active:scale-[0.98] shadow-xs disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isFr ? 'Télécharger' : 'Download'}</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onDownloadTxt} className="cursor-pointer">
              <FileText className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Document texte (.txt)' : 'Text document (.txt)'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportJson} className="cursor-pointer">
              <FileJson className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Statistiques JSON (.json)' : 'JSON statistics (.json)'}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onCopyReport} className="cursor-pointer">
              <BarChart2 className="w-3.5 h-3.5 mr-2 text-zinc-500" />
              <span>{isFr ? 'Copier le rapport statistique' : 'Copy statistics report'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
