import React from 'react';
import { FileCode2, Upload } from 'lucide-react';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { useLocale } from '@/hooks/use-locale';
import type { Language, JsMetrics, JsIssue } from '../../lib/js-formatter-logic';

interface JsSourcePanelProps {
  input: string;
  onInputChange: (val: string) => void;
  language: Language;
  metrics: JsMetrics;
  hasContent: boolean;
  wordWrap: boolean;
  setWordWrap?: (val: boolean) => void;
  editorHeight?: number;
  issues?: JsIssue[];
  errorLine?: number;
  onFileUpload: (file: File) => void;
  hideHeader?: boolean;
}

export function JsSourcePanel({
  input,
  onInputChange,
  language,
  metrics,
  hasContent,
  wordWrap,
  setWordWrap,
  issues = [],
  errorLine,
  onFileUpload,
  hideHeader = false,
}: JsSourcePanelProps) {
  const { isFr } = useLocale();
  const lineCount = input ? input.split('\n').length : 0;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Source {language === 'typescript' ? 'TypeScript' : 'JavaScript'}
            </span>
            {hasContent && (
              <span className="text-[11px] font-mono text-zinc-400">
                ({lineCount} {isFr ? 'lignes' : 'lines'} ·{' '}
                {metrics.totalFunctions} {isFr ? 'fonctions' : 'functions'} ·{' '}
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
                accept=".js,.ts,.jsx,.tsx,.mjs,.cjs,.txt"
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
          onChange={onInputChange}
          language={language === 'typescript' ? 'typescript' : 'javascript'}
          wordWrap={wordWrap}
          errorLine={errorLine}
          placeholder={
            isFr
              ? `Collez ou tapez votre code ${language === 'typescript' ? 'TypeScript' : 'JavaScript'} ici...`
              : `Paste or type your ${language === 'typescript' ? 'TypeScript' : 'JavaScript'} code here...`
          }
        />
      </div>
    </div>
  );
}
