import React, { useState } from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import type {
  Mode,
  CssMetrics,
  CssIssue,
  CSS_SAMPLES,
} from '@/lib/css-formatter-logic';
import { CssSourcePanel } from './CssSourcePanel';
import { CssOutputPanel } from './CssOutputPanel';

export interface CssFormatterWorkbenchProps {
  input: string;
  setInput: (val: string) => void;
  wordWrap: boolean;
  setWordWrap?: (val: boolean) => void;
  editorHeight?: number;
  isDragOver: boolean;
  setIsDragOver: (over: boolean) => void;
  metrics: CssMetrics;
  hasContent: boolean;
  mode: Mode;
  output?: string;
  isFr: boolean;
  issues?: CssIssue[];
  onFileUpload: (file: File) => void;
  onLoadSample?: (key: keyof typeof CSS_SAMPLES) => void;
}

export function CssFormatterWorkbench({
  input,
  setInput,
  wordWrap,
  setWordWrap,
  isDragOver,
  setIsDragOver,
  metrics,
  hasContent,
  mode,
  output = '',
  isFr,
  issues = [],
  onFileUpload,
}: CssFormatterWorkbenchProps) {
  const [outputWordWrap, setOutputWordWrap] = useState(true);
  const lineCount = input ? input.split('\n').length : 0;
  const sourceTitle = isFr ? 'Source CSS' : 'CSS Source';

  const sourceMetrics = hasContent ? (
    <span className="flex items-center gap-1.5">
      <span>
        ({lineCount} {isFr ? 'lignes' : 'lines'} · {metrics.totalRules}{' '}
        {isFr ? 'règles' : 'rules'} · {metrics.inputBytes}{' '}
        {isFr ? 'octets' : 'bytes'})
      </span>
    </span>
  ) : undefined;

  const outputTitle =
    mode === 'minify'
      ? isFr
        ? 'CSS Minifié'
        : 'Minified CSS'
      : isFr
      ? 'CSS Formaté'
      : 'Formatted CSS';

  const outputMetrics = hasContent ? (
    <span className="flex items-center gap-1.5">
      <span>
        {metrics.outputBytes} {isFr ? 'octets' : 'bytes'}
      </span>
      {mode === 'minify' && metrics.savingsPercent > 0 && (
        <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-medium">
          -{metrics.savingsPercent}%
        </span>
      )}
    </span>
  ) : undefined;

  return (
    <StudioWorkbenchSplit
      className="w-full shadow-xs"
      isDragOver={isDragOver}
      dragMessage={
        isFr
          ? 'Déposez votre fichier .css pour le formater'
          : 'Drop your .css file to format it'
      }
      onDropFile={(file: File) => {
        setIsDragOver(false);
        onFileUpload(file);
      }}
      sourceTitle={sourceTitle}
      sourceMetrics={sourceMetrics}
      sourceUpload={{
        onFileSelect: onFileUpload,
        accept: '.css,.txt,text/css',
        label: isFr ? 'Importer .css' : 'Import .css',
      }}
      sourceWrap={
        hasContent
          ? {
              wrapped: wordWrap,
              onToggle: setWordWrap || (() => {}),
            }
          : undefined
      }
      outputTitle={outputTitle}
      outputMetrics={outputMetrics}
      outputWrap={
        hasContent
          ? {
              wrapped: outputWordWrap,
              onToggle: setOutputWordWrap,
            }
          : undefined
      }
      height={540}
      isFr={isFr}
      sourceContent={
        <CssSourcePanel
          input={input}
          setInput={setInput}
          wordWrap={wordWrap}
          setWordWrap={setWordWrap}
          metrics={metrics}
          hasContent={hasContent}
          isFr={isFr}
          issues={issues}
          errorLine={issues[0]?.line}
          onFileUpload={onFileUpload}
          hideHeader={true}
        />
      }
      outputContent={
        <CssOutputPanel
          output={output}
          wordWrap={outputWordWrap}
          hasContent={hasContent}
          isFr={isFr}
        />
      }
    />
  );
}
