import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { Code2, Terminal, Play } from 'lucide-react';
import { useLocale } from '@/hooks/use-locale';
import type {
  Mode,
  Language,
  IndentSize,
  QuotesStyle,
  ViewOutput,
  JsMetrics,
  ExecutionLog,
  JsIssue,
  JS_SAMPLES,
} from '../../lib/js-formatter-logic';
import { JsFormatterToolbar } from './JsFormatterToolbar';
import { JsSourcePanel } from './JsSourcePanel';
import { JsOutputPanel } from './JsOutputPanel';

interface JsFormatterWorkbenchProps {
  input: string;
  onInputChange: (val: string) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  indent: IndentSize;
  setIndent: (indent: IndentSize) => void;
  semicolons: boolean;
  setSemicolons: (semis: boolean) => void;
  quotes: QuotesStyle;
  setQuotes: (quotes: QuotesStyle) => void;
  stripComments: boolean;
  setStripComments: (strip: boolean) => void;
  wordWrap: boolean;
  setWordWrap: (wrap: boolean) => void;
  outputView: ViewOutput;
  setOutputView: (view: ViewOutput) => void;
  executionLogs: ExecutionLog[];
  setExecutionLogs: (logs: ExecutionLog[]) => void;
  executionTime: number | null;
  setExecutionTime: (time: number | null) => void;
  editorHeight?: number;
  isDragOver: boolean;
  setIsDragOver: (drag: boolean) => void;
  output: string;
  metrics: JsMetrics;
  issues?: JsIssue[];
  hasContent: boolean;
  onRunCode: () => void;
  onDownload: () => void;
  onClear: () => void;
  onFileUpload: (file: File) => void;
  onLoadSample?: (key: keyof typeof JS_SAMPLES) => void;
  isFr?: boolean;
}

export function JsFormatterWorkbench({
  input,
  onInputChange,
  mode,
  setMode,
  language,
  setLanguage,
  indent,
  setIndent,
  semicolons,
  setSemicolons,
  quotes,
  setQuotes,
  stripComments,
  setStripComments,
  wordWrap,
  setWordWrap,
  outputView,
  setOutputView,
  executionLogs,
  setExecutionLogs,
  executionTime,
  setExecutionTime,
  isDragOver,
  setIsDragOver,
  output,
  metrics,
  issues = [],
  hasContent,
  onRunCode,
  onDownload,
  onFileUpload,
  isFr: propIsFr,
}: JsFormatterWorkbenchProps) {
  const { isFr: contextIsFr } = useLocale();
  const isFr = propIsFr ?? contextIsFr;
  const [outputWordWrap, setOutputWordWrap] = React.useState(true);

  const lineCount = input ? input.split('\n').length : 0;
  const langLabel = language === 'typescript' ? 'TypeScript' : 'JavaScript';
  const sourceTitle = isFr ? `Source ${langLabel}` : `${langLabel} Source`;

  const sourceMetrics = hasContent ? (
    <span>
      ({lineCount} {isFr ? 'lignes' : 'lines'} · {metrics.totalFunctions}{' '}
      {isFr ? 'fonctions' : 'functions'} · {metrics.inputBytes}{' '}
      {isFr ? 'octets' : 'bytes'})
    </span>
  ) : undefined;

  const outputTitle =
    outputView === 'code'
      ? mode === 'minify'
        ? isFr ? 'JS Minifié' : 'Minified JS'
        : isFr ? 'JS Formaté' : 'Formatted JS'
      : isFr ? "Console d'exécution" : 'Execution Console';

  const outputMetrics =
    outputView === 'code' && hasContent ? (
      <span className="flex items-center gap-1.5">
        <span>{metrics.outputBytes} {isFr ? 'octets' : 'bytes'}</span>
        {mode === 'minify' && metrics.savingsPercent > 0 && (
          <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-medium">
            -{metrics.savingsPercent}%
          </span>
        )}
      </span>
    ) : undefined;

  const outputActions = (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5 p-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-white/10">
        <button
          type="button"
          onClick={() => setOutputView('code')}
          className={`flex items-center gap-1 px-2 py-0.5 text-xs rounded transition-colors cursor-pointer ${
            outputView === 'code'
              ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
          }`}
        >
          <Code2 className="w-3 h-3" />
          <span>{isFr ? 'Code' : 'Code'}</span>
        </button>
        <button
          type="button"
          onClick={() => setOutputView('console')}
          className={`flex items-center gap-1 px-2 py-0.5 text-xs rounded transition-colors cursor-pointer ${
            outputView === 'console'
              ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
          }`}
        >
          <Terminal className="w-3 h-3" />
          <span>{isFr ? 'Console' : 'Console'}</span>
        </button>
      </div>
      <button
        type="button"
        onClick={onRunCode}
        className="flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition-colors active:scale-[0.98] cursor-pointer"
      >
        <Play className="w-3 h-3 fill-current" />
        <span>{isFr ? 'Exécuter' : 'Run'}</span>
      </button>
    </div>
  );

  return (
    <div className="w-full space-y-4">
      {/* Barre de commande supérieure épurée */}
      <JsFormatterToolbar
        mode={mode}
        setMode={setMode}
        language={language}
        setLanguage={setLanguage}
        indent={indent}
        setIndent={setIndent}
        semicolons={semicolons}
        setSemicolons={setSemicolons}
        quotes={quotes}
        setQuotes={setQuotes}
        stripComments={stripComments}
        setStripComments={setStripComments}
        hasContent={hasContent}
        output={output}
        isFr={isFr}
        onDownload={onDownload}
      />

      {/* Atelier principal canonique via StudioWorkbenchSplit */}
      <StudioWorkbenchSplit
        className="w-full shadow-xs"
        isDragOver={isDragOver}
        dragMessage={
          isFr
            ? `Déposez votre fichier .${language === 'typescript' ? 'ts' : 'js'} pour le formater`
            : `Drop your .${language === 'typescript' ? 'ts' : 'js'} file to format it`
        }
        onDropFile={(file: File) => {
          setIsDragOver(false);
          onFileUpload(file);
        }}
        sourceTitle={sourceTitle}
        sourceMetrics={sourceMetrics}
        sourceUpload={{
          onFileSelect: onFileUpload,
          accept:
            language === 'typescript'
              ? '.ts,.tsx,.txt'
              : '.js,.jsx,.mjs,.cjs,.txt',
          label: isFr
            ? `Importer .${language === 'typescript' ? 'ts' : 'js'}`
            : `Import .${language === 'typescript' ? 'ts' : 'js'}`,
        }}
        sourceWrap={
          hasContent
            ? {
                wrapped: wordWrap,
                onToggle: setWordWrap,
              }
            : undefined
        }
        outputTitle={outputTitle}
        outputMetrics={outputMetrics}
        outputActions={outputActions}
        outputWrap={
          hasContent && outputView === 'code'
            ? {
                wrapped: outputWordWrap,
                onToggle: setOutputWordWrap,
              }
            : undefined
        }
        height={540}
        isFr={isFr}
        sourceContent={
          <JsSourcePanel
            input={input}
            onInputChange={onInputChange}
            language={language}
            metrics={metrics}
            hasContent={hasContent}
            wordWrap={wordWrap}
            setWordWrap={setWordWrap}
            issues={issues}
            errorLine={issues[0]?.line}
            onFileUpload={onFileUpload}
            hideHeader={true}
          />
        }
        outputContent={
          <JsOutputPanel
            outputView={outputView}
            setOutputView={setOutputView}
            mode={mode}
            metrics={metrics}
            hasContent={hasContent}
            output={output}
            language={language}
            wordWrap={outputWordWrap}
            setWordWrap={setOutputWordWrap}
            executionLogs={executionLogs}
            setExecutionLogs={setExecutionLogs}
            executionTime={executionTime}
            setExecutionTime={setExecutionTime}
            onRunCode={onRunCode}
            hideHeader={true}
          />
        }
      />
    </div>
  );
}
