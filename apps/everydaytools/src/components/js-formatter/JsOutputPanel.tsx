import React from 'react';
import { Code2, Terminal, FileCode2, Play } from 'lucide-react';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { useLocale } from '@/hooks/use-locale';
import { ActionTooltip } from '@/components/ui/tooltip';
import type {
  Mode,
  ViewOutput,
  JsMetrics,
  ExecutionLog,
  Language,
} from '../../lib/js-formatter-logic';

interface JsOutputPanelProps {
  outputView: ViewOutput;
  setOutputView: (view: ViewOutput) => void;
  mode: Mode;
  metrics: JsMetrics;
  hasContent: boolean;
  wordWrap: boolean;
  setWordWrap?: (val: boolean) => void;
  editorHeight?: number;
  output?: string;
  language?: Language;
  executionLogs: ExecutionLog[];
  setExecutionLogs: (logs: ExecutionLog[]) => void;
  executionTime: number | null;
  setExecutionTime: (time: number | null) => void;
  onRunCode: () => void;
  hideHeader?: boolean;
}

export function JsOutputPanel({
  outputView,
  setOutputView,
  mode,
  metrics,
  hasContent,
  wordWrap,
  setWordWrap,
  output,
  language = 'javascript',
  executionLogs,
  setExecutionLogs,
  executionTime,
  setExecutionTime,
  onRunCode,
  hideHeader = false,
}: JsOutputPanelProps) {
  const { isFr } = useLocale();

  const plainOutput = output || '';

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {/* Commutateur de vue : Code JS/TS vs Console d'Exécution */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setOutputView('code')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  outputView === 'code'
                    ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                }`}
              >
                <Code2 className="w-3 h-3" />
                <span>
                  {isFr ? 'Code' : 'Code'}{' '}
                  {mode === 'minify'
                    ? isFr ? 'minifié' : 'minified'
                    : isFr ? 'formaté' : 'formatted'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setOutputView('console')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  outputView === 'console'
                    ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                }`}
              >
                <Terminal className="w-3 h-3" />
                <span>{isFr ? "Console d'exécution" : 'Execution console'}</span>
              </button>
            </div>

            {/* Télémétrie en mode Minify */}
            {mode === 'minify' && metrics.savingsPercent > 0 && (
              <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                -{metrics.savingsPercent}% ({metrics.savingsBytes}{' '}
                {isFr ? 'octets gagnés' : 'bytes saved'})
              </span>
            )}
          </div>

          {/* Actions volet de droite : Wrap en mode code + Bouton Exécuter */}
          <div className="flex items-center gap-2">
            {outputView === 'code' && (
              <WrapButton
                wrapped={wordWrap}
                onToggle={setWordWrap}
                size="xs"
                label="Wrap"
              />
            )}
            {hasContent && (
              <ActionTooltip
                label={
                  isFr
                    ? 'Exécuter le code dans un environnement bac à sable sécurisé'
                    : 'Run code in a secure sandbox environment'
                }
                side="bottom"
              >
                <button
                  type="button"
                  onClick={onRunCode}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-600 text-white hover:bg-emerald-700 transition-colors active:scale-[0.98] cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{isFr ? 'Exécuter' : 'Run'}</span>
                </button>
              </ActionTooltip>
            )}
          </div>
        </div>
      )}

      {/* Contenu du volet de droite */}
      {outputView === 'code' ? (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-zinc-50/20 dark:bg-zinc-900/10">
          {!hasContent ? (
            <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
              <FileCode2 className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
              <p className="text-xs text-zinc-500">
                {isFr
                  ? 'Collez ou déposez votre script pour commencer'
                  : 'Paste or drop your script to begin'}
              </p>
            </div>
          ) : (
            <StudioCodeEditor
              value={plainOutput}
              language={language === 'typescript' ? 'typescript' : 'javascript'}
              readOnly={true}
              wordWrap={wordWrap}
            />
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col p-4 bg-zinc-950 text-zinc-100 font-mono text-xs overflow-auto">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-800 text-[11px] text-zinc-400">
            <span>
              {isFr
                ? 'Console JavaScript (Sandboxed Web Worker)'
                : 'JavaScript Console (Sandboxed Web Worker)'}
            </span>
            <div className="flex items-center gap-3">
              {executionTime !== null && (
                <span className="text-emerald-400">
                  {executionTime.toFixed(1)} ms
                </span>
              )}
              {executionLogs.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setExecutionLogs([]);
                    setExecutionTime(null);
                  }}
                  className="text-zinc-400 hover:text-zinc-200 transition-colors underline cursor-pointer"
                >
                  {isFr ? 'Effacer la console' : 'Clear console'}
                </button>
              )}
            </div>
          </div>

          {executionLogs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 select-none py-12">
              <Terminal className="w-8 h-8 mb-2 stroke-[1.5] opacity-40" />
              <p className="text-xs">
                {isFr
                  ? "Cliquez sur « Exécuter » pour évaluer votre script et observer les logs d'exécution."
                  : 'Click "Run" to evaluate your script and view output logs.'}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 flex-1">
              {executionLogs.map((log, index) => (
                <div
                  key={index}
                  className={`flex items-start gap-2 py-1 px-2 rounded ${
                    log.type === 'error'
                      ? 'bg-rose-950/40 text-rose-300 border-l-2 border-rose-500'
                      : log.type === 'warn'
                      ? 'bg-amber-950/40 text-amber-300 border-l-2 border-amber-500'
                      : log.type === 'info'
                      ? 'bg-blue-950/40 text-blue-300 border-l-2 border-blue-500'
                      : 'text-zinc-300'
                  }`}
                >
                  <span className="text-[10px] text-zinc-500 select-none shrink-0 mt-0.5">
                    {log.time}
                  </span>
                  <span className="font-semibold uppercase text-[10px] tracking-wider shrink-0 mt-0.5">
                    [{log.type}]
                  </span>
                  <pre className="whitespace-pre-wrap break-words flex-1 font-mono text-xs">
                    {log.text}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
