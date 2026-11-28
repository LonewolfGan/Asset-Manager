import React from 'react';
import { FileCode2, Upload } from 'lucide-react';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { type CssMetrics, type CssIssue } from '@/lib/css-formatter-logic';

export interface CssSourcePanelProps {
  input: string;
  setInput: (val: string) => void;
  wordWrap: boolean;
  setWordWrap?: (val: boolean) => void;
  editorHeight?: number;
  metrics: CssMetrics;
  hasContent: boolean;
  isFr: boolean;
  issues?: CssIssue[];
  errorLine?: number;
  onFileUpload: (file: File) => void;
  hideHeader?: boolean;
}

export const CssSourcePanel: React.FC<CssSourcePanelProps> = ({
  input,
  setInput,
  wordWrap,
  setWordWrap,
  metrics,
  hasContent,
  isFr,
  issues = [],
  errorLine,
  onFileUpload,
  hideHeader = false,
}) => {
  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Source CSS
            </span>
            {hasContent && (
              <span className="text-[11px] font-mono text-zinc-400">
                ({input.split('\n').length} {isFr ? 'lignes' : 'lines'} ·{' '}
                {metrics.totalRules} {isFr ? 'règles' : 'rules'} ·{' '}
                {metrics.inputBytes} {isFr ? 'octets' : 'bytes'})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <WrapButton
              wrapped={wordWrap}
              onToggle={setWordWrap}
              size="xs"
              label="Wrap"
            />
            <label className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 px-2 py-0.5 rounded transition-colors cursor-pointer flex items-center gap-1">
              <Upload className="w-3 h-3" />
              <span>{isFr ? 'Importer' : 'Import'}</span>
              <input
                type="file"
                accept=".css,.txt,text/css"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onFileUpload(file);
                    e.target.value = '';
                  }
                }}
              />
            </label>
          </div>
        </div>
      )}

      {/* Zone d'édition avec CodeMirror 6 */}
      <div className="flex-1 min-h-0 h-full flex flex-col overflow-hidden">
        <StudioCodeEditor
          value={input}
          onChange={setInput}
          language="css"
          wordWrap={wordWrap}
          errorLine={errorLine}
          placeholder={
            isFr
              ? 'Collez ou tapez votre feuille de style CSS ici...'
              : 'Paste or type your CSS stylesheet here...'
          }
        />
      </div>
    </div>
  );
};
