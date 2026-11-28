import React from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { UrlMode } from '@/hooks/use-url-encoder-workflow';
import { UrlByteStats, getConversionPlaceholder } from '@/lib/url-export-logic';

interface UrlInputPaneProps {
  isFr: boolean;
  input: string;
  onUpdateInput: (val: string) => void;
  mode: UrlMode;
  wordWrap: boolean;
  setWordWrap?: (wrap: boolean) => void;
  error: string | null;
  hasInput: boolean;
  inputStats: UrlByteStats;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  onFileUpload: (file: File) => void;
  hideHeader?: boolean;
}

export const UrlInputPane: React.FC<UrlInputPaneProps> = ({
  isFr,
  input,
  onUpdateInput,
  mode,
  wordWrap,
  setWordWrap,
  error,
  hasInput,
  inputStats,
  isDragging,
  setIsDragging,
  onFileUpload,
  hideHeader = false,
}) => {
  return (
    <div
      className={`flex flex-col relative flex-1 h-full min-h-0 transition-colors ${
        isDragging ? 'ring-2 ring-inset ring-zinc-500/40 bg-zinc-500/5' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFileUpload(file);
      }}
    >
      {/* Barre d'en-tête volet gauche */}
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between text-xs">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
            {mode === 'encode'
              ? isFr
                ? 'Texte / URL Source'
                : 'Source Text / URL'
              : isFr
              ? 'URL Encodée'
              : 'Encoded URL'}
          </span>

          <div className="flex items-center gap-2 flex-wrap">
            <WrapButton
              wrapped={wordWrap}
              onToggle={setWordWrap}
              size="xs"
              label="Wrap"
            />
            {hasInput && (
              <span className="text-[11px] font-mono text-zinc-400">
                {inputStats.chars} {isFr ? 'car.' : 'chars'} · {inputStats.bytes}{' '}
                {isFr ? 'octets' : 'bytes'}
              </span>
            )}

            <label className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-800 hover:border-[var(--accent)]/50 hover:text-[var(--accent)] dark:hover:text-[var(--accent)] text-zinc-600 dark:text-zinc-400 cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{isFr ? 'Importer .txt' : 'Import .txt'}</span>
              <input
                type="file"
                accept=".txt,.url"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    onFileUpload(e.target.files[0]);
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* Saisie brute CodeMirror 6 */}
      <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden">
        <StudioCodeEditor
          value={input}
          onChange={onUpdateInput}
          wordWrap={wordWrap}
          placeholder={getConversionPlaceholder(mode, isFr)}
        />
      </div>

      {/* Alerte d'erreur de décodage ancrée sans boîte flottante */}
      {error && hasInput && (
        <div className="px-4 py-2.5 border-t border-rose-200 dark:border-rose-950/60 bg-rose-50/50 dark:bg-rose-950/20 text-xs text-rose-600 dark:text-rose-400 font-mono flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
