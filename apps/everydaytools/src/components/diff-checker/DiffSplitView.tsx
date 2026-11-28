import React from 'react';
import { Edit3 } from 'lucide-react';
import { type DiffLine } from '@/lib/diff-checker-logic';

interface DiffSplitViewProps {
  diffLines: DiffLine[];
  textA: string;
  textB: string;
  editorHeight: number;
  wordWrap?: boolean;
  sourceWordWrap?: boolean;
  outputWordWrap?: boolean;
  activeLineIndex?: number;
  onSelectLine?: (lineIdx: number) => void;
  onEditClick?: () => void;
  changeRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  isFr: boolean;
}

export function DiffSplitView({
  diffLines,
  textA,
  textB,
  editorHeight,
  wordWrap = true,
  sourceWordWrap,
  outputWordWrap,
  activeLineIndex,
  onSelectLine,
  onEditClick,
  changeRefs,
  scrollContainerRef,
  isFr,
}: DiffSplitViewProps) {
  const isSourceWrap = sourceWordWrap ?? wordWrap;
  const isOutputWrap = outputWordWrap ?? wordWrap;
  return (
    <div className="flex flex-col">
      {/* En-tête des deux colonnes avec bouton retour vers l'édition */}
      <div className="grid grid-cols-2 divide-x divide-zinc-200 dark:divide-white/10 h-10 border-b border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-900/50 text-xs font-semibold select-none">
        <div className="px-4 flex items-center justify-between text-zinc-700 dark:text-zinc-300">
          <span>{isFr ? 'Texte Original' : 'Original Text'}</span>
          <span className="font-mono text-[11px] text-zinc-400">
            {textA ? textA.split('\n').length : 0} {isFr ? 'lignes' : 'lines'}
          </span>
        </div>
        <div className="px-4 flex items-center justify-between text-zinc-700 dark:text-zinc-300">
          <div className="flex items-center gap-2">
            <span>{isFr ? 'Texte Modifié' : 'Modified Text'}</span>
            <span className="font-mono text-[11px] text-zinc-400">
              {textB ? textB.split('\n').length : 0} {isFr ? 'lignes' : 'lines'}
            </span>
          </div>
          {onEditClick && (
            <button
              type="button"
              onClick={onEditClick}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer active:scale-[0.98]"
            >
              <Edit3 className="w-3 h-3" />
              <span>{isFr ? 'Modifier' : 'Edit'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Lignes du Diff côte à côte */}
      <div
        ref={scrollContainerRef}
        style={{ height: `${editorHeight - 40}px` }}
        className="overflow-auto font-mono text-xs select-text divide-y divide-zinc-100 dark:divide-white/5"
      >
        {diffLines.map((line, idx) => {
          const isChanged = line.type !== 'equal';
          const isActive = idx === activeLineIndex;

          return (
            <div
              key={idx}
              ref={(el) => {
                changeRefs.current[idx] = el;
              }}
              onClick={isChanged && onSelectLine ? () => onSelectLine(idx) : undefined}
              className={`grid grid-cols-2 divide-x divide-zinc-200 dark:divide-white/10 group transition-[box-shadow,opacity,background-color] duration-150 ${
                isChanged ? 'cursor-pointer hover:opacity-95' : ''
              } ${
                isActive
                  ? 'ring-2 ring-zinc-900 dark:ring-zinc-100 ring-inset relative z-10 shadow-xs'
                  : ''
              }`}
            >
              {/* Volet Original */}
              <div
                className={`flex items-start min-h-[24px] ${
                  line.type === 'delete'
                    ? 'bg-red-500/10 dark:bg-red-950/25 border-l-2 border-red-500'
                    : line.type === 'modify'
                    ? 'bg-red-500/5 dark:bg-red-950/15 border-l-2 border-red-400'
                    : line.type === 'insert'
                    ? 'bg-zinc-100/40 dark:bg-zinc-900/20 opacity-50'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/30'
                }`}
              >
                <div className="w-12 shrink-0 py-1 pr-2 text-right text-[11px] font-mono text-zinc-400 select-none border-r border-zinc-200/60 dark:border-white/5">
                  {line.lineA ?? ''}
                </div>
                <div
                  className={`flex-1 py-1 px-3 ${
                    isSourceWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                  }`}
                >
                  {line.type === 'modify' && line.tokensA ? (
                    line.tokensA.map((tok, tIdx) => (
                      <span
                        key={tIdx}
                        className={
                          tok.type === 'delete'
                            ? 'bg-red-500/25 dark:bg-red-500/30 text-red-900 dark:text-red-200 rounded px-0.5 line-through decoration-red-500/60'
                            : 'text-zinc-800 dark:text-zinc-200'
                        }
                      >
                        {tok.text}
                      </span>
                    ))
                  ) : (
                    <span
                      className={
                        line.type === 'delete'
                          ? 'text-red-800 dark:text-red-300'
                          : 'text-zinc-800 dark:text-zinc-200'
                      }
                    >
                      {line.textA ?? ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Volet Modifié */}
              <div
                className={`flex items-start min-h-[24px] ${
                  line.type === 'insert'
                    ? 'bg-emerald-500/10 dark:bg-emerald-950/25 border-l-2 border-emerald-500'
                    : line.type === 'modify'
                    ? 'bg-emerald-500/5 dark:bg-emerald-950/15 border-l-2 border-emerald-400'
                    : line.type === 'delete'
                    ? 'bg-zinc-100/40 dark:bg-zinc-900/20 opacity-50'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/30'
                }`}
              >
                <div className="w-12 shrink-0 py-1 pr-2 text-right text-[11px] font-mono text-zinc-400 select-none border-r border-zinc-200/60 dark:border-white/5">
                  {line.lineB ?? ''}
                </div>
                <div
                  className={`flex-1 py-1 px-3 ${
                    isOutputWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                  }`}
                >
                  {line.type === 'modify' && line.tokensB ? (
                    line.tokensB.map((tok, tIdx) => (
                      <span
                        key={tIdx}
                        className={
                          tok.type === 'insert'
                            ? 'bg-emerald-500/25 dark:bg-emerald-500/30 text-emerald-900 dark:text-emerald-200 rounded px-0.5 font-semibold'
                            : 'text-zinc-800 dark:text-zinc-200'
                        }
                      >
                        {tok.text}
                      </span>
                    ))
                  ) : (
                    <span
                      className={
                        line.type === 'insert'
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-zinc-800 dark:text-zinc-200'
                      }
                    >
                      {line.textB ?? ''}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
