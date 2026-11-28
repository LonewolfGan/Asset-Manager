import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { useLocale } from '@/hooks/use-locale';
import { HtmlSourcePane } from './HtmlSourcePane';
import { HtmlResultPane } from './HtmlResultPane';
import type {
  Mode,
  HtmlMetrics,
  HtmlIssue,
} from '@/lib/html-formatter-logic';

interface HtmlFormatterWorkbenchProps {
  input: string;
  hasContent: boolean;
  wordWrap: boolean;
  onToggleWordWrap?: (val: boolean) => void;
  isDragOver: boolean;
  mode: Mode;
  output: string;
  metrics: HtmlMetrics;
  issues?: HtmlIssue[];
  onInputChange: (val: string) => void;
  onFileUpload: (file: File) => void;
  setIsDragOver: (val: boolean) => void;
}

export function HtmlFormatterWorkbench({
  input,
  hasContent,
  wordWrap,
  onToggleWordWrap,
  isDragOver,
  mode,
  output,
  metrics,
  issues = [],
  onInputChange,
  onFileUpload,
  setIsDragOver,
}: HtmlFormatterWorkbenchProps) {
  const { isFr } = useLocale();
  const [outputWordWrap, setOutputWordWrap] = React.useState(true);

  const lineCount = input ? input.split('\n').length : 0;
  const sourceTitle = isFr ? 'Source HTML' : 'HTML Source';

  const sourceMetrics = hasContent ? (
    <span>
      ({lineCount} {isFr ? 'lignes' : 'lines'} · {metrics.inputBytes}{' '}
      {isFr ? 'octets' : 'bytes'})
    </span>
  ) : undefined;

  const outputTitle =
    mode === 'minify'
      ? isFr
        ? 'HTML Minifié'
        : 'Minified HTML'
      : isFr
      ? 'HTML Formaté'
      : 'Formatted HTML';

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
          ? 'Déposez votre fichier .html pour le formater'
          : 'Drop your .html file to format it'
      }
      onDropFile={(file: File) => {
        setIsDragOver(false);
        onFileUpload(file);
      }}
      sourceTitle={sourceTitle}
      sourceMetrics={sourceMetrics}
      sourceUpload={{
        onFileSelect: onFileUpload,
        accept: '.html,.htm,.txt,text/html',
        label: isFr ? 'Importer .html' : 'Import .html',
      }}
      sourceWrap={
        hasContent
          ? {
              wrapped: wordWrap,
              onToggle: onToggleWordWrap || (() => {}),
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
        <HtmlSourcePane
          input={input}
          hasContent={hasContent}
          wordWrap={wordWrap}
          onToggleWordWrap={onToggleWordWrap}
          inputBytes={metrics.inputBytes}
          errorLine={issues[0]?.line}
          issues={issues}
          onInputChange={onInputChange}
          onFileUpload={onFileUpload}
          hideHeader={true}
        />
      }
      outputContent={
        <HtmlResultPane
          wordWrap={outputWordWrap}
          hasContent={hasContent}
          output={output}
        />
      }
    />
  );
}
