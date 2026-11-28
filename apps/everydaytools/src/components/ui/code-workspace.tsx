import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  Trash2,
  Search,
  AlertCircle,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import CopyButton from '@/components/ui/copy-button';
import { WrapButton } from '@/components/ui/wrap-button';
import { ActionTooltip } from '@/components/ui/tooltip';

export interface CodeWorkspaceProps {
  /** Mode: 'input' for typing/pasting, 'preview' for read-only outputs */
  mode?: 'input' | 'preview';
  /** Value string (controlled) */
  value: string;
  /** Callback fired when text changes (input mode) */
  onChange?: (val: string) => void;
  /** Format identifier or file extension: 'json' | 'csv' | 'html' | 'markdown' | 'txt' | 'xml' | 'yaml' */
  format?: 'json' | 'csv' | 'html' | 'markdown' | 'txt' | 'xml' | 'yaml' | string;
  /** Custom format title or badge label */
  formatLabel?: string;
  /** Custom format icon path (e.g. "/icons/json.svg") */
  formatIcon?: string;
  /** Placeholder text for input mode */
  placeholder?: string;
  /** Callback fired when Cmd/Ctrl + Enter is pressed */
  onSubmit?: () => void;
  /** Optional filename for download button in preview mode */
  downloadFilename?: string;
  /** Custom download handler */
  onDownload?: () => void;
  /** Custom clear handler */
  onClear?: () => void;
  /** Optional format/beautify function */
  onFormat?: () => void;
  /** Minimum height of the editor area (default: 280px) */
  minHeight?: string;
  /** Maximum height of the editor area (default: 560px) */
  maxHeight?: string;
  /** Additional CSS class names */
  className?: string;
  /** Controlled fullscreen state */
  isFullscreen?: boolean;
  /** Callback when fullscreen toggles */
  onToggleFullscreen?: (fullscreen: boolean) => void;
  /** Disable internal fullscreen modal portal (e.g. when parent modal handles maximize) */
  disablePortal?: boolean;
}

export const CodeWorkspace: React.FC<CodeWorkspaceProps> = ({
  mode = 'input',
  value,
  onChange,
  format = 'txt',
  formatLabel,
  formatIcon,
  placeholder = 'Veuillez saisir votre texte ou code ici...',
  onSubmit,
  downloadFilename,
  onDownload,
  onClear,
  onFormat,
  minHeight = '280px',
  maxHeight = '560px',
  className = '',
  isFullscreen: isFullscreenProp,
  onToggleFullscreen,
  disablePortal = false,
}) => {
  const isInput = mode === 'input';
  const isReadOnly = mode === 'preview';

  const [wrapLines, setWrapLines] = useState(true);
  const [internalFullscreen, setInternalFullscreen] = useState(false);
  const isControlledFullscreen = isFullscreenProp !== undefined;
  const isFullscreen = isControlledFullscreen ? isFullscreenProp : internalFullscreen;

  const handleToggleFullscreen = useCallback(() => {
    const nextVal = !isFullscreen;
    if (onToggleFullscreen) {
      onToggleFullscreen(nextVal);
    }
    if (!isControlledFullscreen) {
      setInternalFullscreen(nextVal);
    }
  }, [isFullscreen, onToggleFullscreen, isControlledFullscreen]);

  const [isDragOver, setIsDragOver] = useState(false);
  const [syntaxError, setSyntaxError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const portalTextareaRef = useRef<HTMLTextAreaElement>(null);
  const portalLineNumbersRef = useRef<HTMLDivElement>(null);
  const portalOverlayRef = useRef<HTMLDivElement>(null);
  const inlineTouchStartY = useRef<number | null>(null);
  const portalTouchStartY = useRef<number | null>(null);

  // Compute live telemetry
  const telemetry = useMemo(() => {
    const text = value || '';
    let lineCount = 0;
    if (text.length > 0) {
      let count = 1;
      for (let i = 0; i < text.length; i++) {
        if (text.charCodeAt(i) === 10) count++;
      }
      lineCount = count;
    }
    const chars = text.length;
    let words = 0;
    if (chars > 0 && chars <= 500_000) {
      words = text.trim() ? text.trim().split(/\s+/).length : 0;
    } else if (chars > 500_000) {
      words = Math.round(chars / 6);
    }
    const bytes = new Blob([text]).size;
    let formattedSize = `${bytes} B`;
    if (bytes >= 1024 * 1024) {
      formattedSize = `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    } else if (bytes >= 1024) {
      formattedSize = `${(bytes / 1024).toFixed(1)} Ko`;
    }

    return { lines: lineCount, chars, words, size: formattedSize };
  }, [value]);

  // Syntax validation for JSON
  useEffect(() => {
    if (format === 'json' && value && value.trim()) {
      try {
        JSON.parse(value);
        setSyntaxError(null);
      } catch (err: any) {
        setSyntaxError(err?.message || 'Syntaxe JSON invalide');
      }
    } else {
      setSyntaxError(null);
    }
  }, [value, format]);

  // Lock body scroll and register Escape key when fullscreen is active (only if portal is enabled)
  useEffect(() => {
    if (!isFullscreen || disablePortal) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isFullscreen, disablePortal, handleToggleFullscreen]);

  // Isolate wheel and touch events in fullscreen overlay so Radix's RemoveScroll cannot block them
  useEffect(() => {
    if (!isFullscreen || disablePortal || !portalOverlayRef.current) return;
    const overlay = portalOverlayRef.current;

    const stopPropagation = (e: Event) => {
      e.stopPropagation();
    };

    overlay.addEventListener('wheel', stopPropagation, { passive: true });
    overlay.addEventListener('touchmove', stopPropagation, { passive: true });
    overlay.addEventListener('touchstart', stopPropagation, { passive: true });

    return () => {
      overlay.removeEventListener('wheel', stopPropagation);
      overlay.removeEventListener('touchmove', stopPropagation);
      overlay.removeEventListener('touchstart', stopPropagation);
    };
  }, [isFullscreen, disablePortal]);

  // Sync scroll between textarea and line numbers
  const handleScroll = (
    e: React.UIEvent<HTMLTextAreaElement>,
    linesRef: React.RefObject<HTMLDivElement | null>
  ) => {
    if (linesRef.current) {
      linesRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  // Handle Tab key in input mode (indent with 2 spaces)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isInput && e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      if (onChange) onChange(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  // Drag & drop file reader
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isInput) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      try {
        const text = await file.text();
        if (onChange) onChange(text);
      } catch (err) {
        console.error('Failed to read dropped file:', err);
      }
    }
  };

  // Auto-beautify if available or default JSON beautify
  const handleBeautify = () => {
    if (onFormat) {
      onFormat();
      return;
    }
    if (format === 'json' && value && onChange) {
      try {
        const parsed = JSON.parse(value);
        onChange(JSON.stringify(parsed, null, 2));
      } catch {
        // syntax error already shown
      }
    }
  };

  // Native text file download in preview mode
  const handleNativeDownload = () => {
    if (onDownload) {
      onDownload();
      return;
    }
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadFilename || `export.${format || 'txt'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Determine label and icon
  const computedLabel =
    formatLabel ||
    (format === 'json'
      ? 'JSON'
      : format === 'csv'
      ? 'CSV'
      : format === 'html'
      ? 'HTML5'
      : format === 'markdown'
      ? 'Markdown'
      : 'Texte Brut');

  const computedIcon =
    formatIcon ||
    (format === 'json'
      ? '/icons/json.svg'
      : format === 'csv'
      ? '/icons/csv.svg'
      : format === 'html'
      ? '/icons/html.svg'
      : format === 'markdown'
      ? '/icons/markdown.svg'
      : '/icons/txt.svg');

  // Shared Toolbar Controls Component
  const renderToolbar = (inPortal = false) => (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-zinc-50/90 dark:bg-zinc-900/60 border-b border-zinc-200/80 dark:border-white/10 rounded-t-2xl shrink-0 min-h-[58px]">
      {/* Left: Format Badge */}
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={computedIcon}
          alt={computedLabel}
          className="w-10 h-10 sm:w-11 sm:h-11 object-contain shrink-0 drop-shadow-xs"
          onError={(e) => {
            (e.currentTarget as HTMLElement).style.display = 'none';
          }}
        />
        <span className="text-xs sm:text-sm font-mono font-semibold tracking-wide text-zinc-900 dark:text-zinc-100 uppercase truncate">
          {computedLabel}
        </span>
      </div>

      {/* Right: Contextual Action Buttons in Monolithic Segmented Dock */}
      <div className="flex items-center shrink-0">
        {/* Input Mode Actions */}
        {isInput && (
          <div className="inline-flex items-stretch h-7.5 sm:h-8 rounded-lg overflow-hidden border border-zinc-200/90 dark:border-white/10 bg-zinc-100/80 dark:bg-zinc-900/90 shadow-2xs divide-x divide-zinc-200/90 dark:divide-white/10">
            {(onFormat || format === 'json') && value.trim() && (
              <ActionTooltip label="Formater et indenter le code" side="top">
                <button
                  type="button"
                  onClick={handleBeautify}
                  className="h-full px-2.5 sm:px-3 rounded-none border-0 flex items-center gap-1.5 text-[11px] font-mono text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10 transition-colors cursor-pointer select-none"
                >
                  <span>Formater</span>
                </button>
              </ActionTooltip>
            )}

            {value.trim() && (
              <ActionTooltip label="Effacer le contenu" side="top">
                <button
                  type="button"
                  onClick={() => {
                    if (onClear) onClear();
                    else if (onChange) onChange('');
                  }}
                  className="h-full px-2.5 rounded-none border-0 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer active:bg-red-100 dark:active:bg-red-900/40"
                >
                  <Trash2 size={12} />
                </button>
              </ActionTooltip>
            )}

            <CopyButton
              text={value}
              size="sm"
              variant="ghost"
              label="Copier"
              className="h-full px-2.5 sm:px-3 rounded-none border-0 shadow-none text-[11px] font-mono text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10"
            />

            <ActionTooltip
              label={isFullscreen ? 'Quitter le plein écran (Échap)' : 'Agrandir en plein écran'}
              side="top"
            >
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Quitter le plein écran' : 'Agrandir en plein écran'}
                className={`h-full px-2.5 sm:px-3 rounded-none border-0 flex items-center gap-1.5 text-[11px] font-mono transition-colors cursor-pointer select-none ${
                  inPortal || isFullscreen
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10'
                }`}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 size={12} />
                    <span className="hidden sm:inline">Fermer</span>
                    <kbd className="hidden md:inline px-1 py-0.2 rounded bg-zinc-300/80 dark:bg-zinc-700 text-[9px]">
                      ÉCHAP
                    </kbd>
                  </>
                ) : (
                  <>
                    <Maximize2 size={12} />
                    <span className="hidden sm:inline">Plein écran</span>
                  </>
                )}
              </button>
            </ActionTooltip>
          </div>
        )}

        {/* Preview / Read-Only Actions: Monolithic Segmented Dock */}
        {isReadOnly && (
          <div
            data-testid="workspace-preview-dock"
            className="inline-flex items-stretch h-7.5 sm:h-8 rounded-lg overflow-hidden border border-zinc-200/90 dark:border-white/10 bg-zinc-100/80 dark:bg-zinc-900/90 shadow-2xs divide-x divide-zinc-200/90 dark:divide-white/10"
          >
            {/* 1. Wrap */}
            <WrapButton
              wrapped={wrapLines}
              onToggle={setWrapLines}
              size="sm"
              variant="ghost"
              className="h-full px-2.5 sm:px-3 text-[11px] font-mono rounded-none border-0 shadow-none hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10"
            >
              <span className="hidden sm:inline">Wrap</span>
            </WrapButton>

            {/* 2. Télécharger */}
            <ActionTooltip label="Télécharger le fichier" side="top">
              <button
                type="button"
                onClick={handleNativeDownload}
                className="h-full px-2.5 sm:px-3 flex items-center gap-1.5 text-[11px] font-mono rounded-none border-0 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10 transition-colors cursor-pointer select-none"
              >
                <Download size={12} />
                <span className="hidden sm:inline">Télécharger</span>
              </button>
            </ActionTooltip>

            {/* 3. Copier */}
            <CopyButton
              text={value}
              size="sm"
              variant="ghost"
              label="Copier"
              className="h-full px-2.5 sm:px-3 text-[11px] font-mono rounded-none border-0 shadow-none text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10"
            />

            {/* 4. Plein écran */}
            <ActionTooltip
              label={isFullscreen ? 'Quitter le plein écran (Échap)' : 'Agrandir en plein écran'}
              side="top"
            >
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Quitter le plein écran' : 'Agrandir en plein écran'}
                className={`h-full px-2.5 sm:px-3 flex items-center gap-1.5 text-[11px] font-mono rounded-none border-0 transition-colors cursor-pointer select-none ${
                  inPortal || isFullscreen
                    ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 font-semibold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-white/5 active:bg-zinc-300/60 dark:active:bg-white/10'
                }`}
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 size={12} />
                    <span className="hidden sm:inline">Fermer</span>
                    <kbd className="hidden md:inline px-1 py-0.2 rounded bg-zinc-300/80 dark:bg-zinc-700 text-[9px]">
                      ÉCHAP
                    </kbd>
                  </>
                ) : (
                  <>
                    <Maximize2 size={12} />
                    <span className="hidden sm:inline">Plein écran</span>
                  </>
                )}
              </button>
            </ActionTooltip>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* ─── INLINE WORKSPACE (Stays strictly anchored in document layout) ─── */}
      <div
        onDragOver={(e) => {
          if (isInput) {
            e.preventDefault();
            setIsDragOver(true);
          }
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`group relative flex flex-col w-full rounded-2xl overflow-hidden bg-white dark:bg-zinc-950 border transition-[color,background-color,border-color,box-shadow] duration-200 shadow-sm ${
          isDragOver
            ? 'border-zinc-500 ring-2 ring-zinc-400/30'
            : 'border-zinc-200/80 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/15'
        } ${className}`}
      >
        {/* Header Toolbar */}
        {renderToolbar(false)}

        {/* Syntax Error Notification */}
        {syntaxError && (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs font-mono shrink-0">
            <AlertCircle size={14} className="shrink-0" />
            <span className="truncate">{syntaxError}</span>
          </div>
        )}

        {/* Editor Surface with Line Numbers */}
        <div
          className="relative grid grid-cols-[3rem_1fr] flex-1 w-full min-h-0 overflow-hidden rounded-b-2xl"
          style={{
            minHeight: isFullscreen ? undefined : minHeight,
            maxHeight: isFullscreen ? undefined : maxHeight,
          }}
        >
          {/* Sticky Line Numbers Column */}
          <div
            ref={lineNumbersRef}
            aria-hidden="true"
            onWheel={(e) => {
              e.stopPropagation();
              if (textareaRef.current) {
                textareaRef.current.scrollTop += e.deltaY;
              }
            }}
            onTouchMove={(e) => {
              e.stopPropagation();
              if (inlineTouchStartY.current !== null && textareaRef.current) {
                const currentY = e.touches[0].clientY;
                const deltaY = inlineTouchStartY.current - currentY;
                inlineTouchStartY.current = currentY;
                textareaRef.current.scrollTop += deltaY;
              }
            }}
            onTouchStart={(e) => {
              inlineTouchStartY.current = e.touches[0].clientY;
            }}
            className="w-12 h-full min-h-0 py-3 pr-2 text-right bg-zinc-50/50 dark:bg-zinc-900/30 border-r border-zinc-200/50 dark:border-white/5 font-mono text-xs text-zinc-300 dark:text-zinc-600 select-none overflow-hidden tabular-nums leading-relaxed shrink-0 cursor-default"
          >
            {telemetry.lines > 0 &&
              Array.from({ length: Math.min(telemetry.lines, 5000) }).map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
          </div>

          {/* Text Area */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange && onChange(e.target.value)}
            onScroll={(e) => handleScroll(e, lineNumbersRef)}
            onKeyDown={handleKeyDown}
            onWheel={(e) => {
              e.stopPropagation();
              e.currentTarget.scrollTop += e.deltaY;
            }}
            onTouchStart={(e) => {
              inlineTouchStartY.current = e.touches[0].clientY;
            }}
            onTouchMove={(e) => {
              e.stopPropagation();
              if (inlineTouchStartY.current !== null) {
                const currentY = e.touches[0].clientY;
                const deltaY = inlineTouchStartY.current - currentY;
                inlineTouchStartY.current = currentY;
                e.currentTarget.scrollTop += deltaY;
              }
            }}
            readOnly={isReadOnly}
            placeholder={placeholder}
            spellCheck={false}
            className={`w-full h-full min-h-0 p-3 font-mono text-xs leading-relaxed bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none resize-none overflow-y-auto transition-colors ${
              wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre overflow-x-auto'
            }`}
            style={{
              tabSize: 2,
            }}
          />
        </div>
      </div>

      {/* ─── FULLSCREEN MODAL PORTAL (Renders directly into document.body only if portal not disabled) ─── */}
      {isFullscreen &&
        !disablePortal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={portalOverlayRef}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/75 backdrop-blur-sm pointer-events-auto animate-in fade-in duration-150"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleToggleFullscreen();
            }}
          >
            <div
              onWheel={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-white/10 shadow-2xl overflow-hidden pointer-events-auto animate-in zoom-in-95 duration-150"
            >
              {/* Header Toolbar */}
              {renderToolbar(true)}

              {/* Syntax Error Notification */}
              {syntaxError && (
                <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-950/40 border-b border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 text-xs font-mono shrink-0">
                  <AlertCircle size={14} className="shrink-0" />
                  <span className="truncate">{syntaxError}</span>
                </div>
              )}

              {/* Editor Surface filling 100% available modal height */}
              <div className="relative grid grid-cols-[3rem_1fr] flex-1 w-full min-h-0 overflow-hidden rounded-b-2xl">
                {/* Sticky Line Numbers Column */}
                <div
                  ref={portalLineNumbersRef}
                  aria-hidden="true"
                  onWheel={(e) => {
                    e.stopPropagation();
                    if (portalTextareaRef.current) {
                      portalTextareaRef.current.scrollTop += e.deltaY;
                    }
                  }}
                  className="w-12 h-full min-h-0 py-3 pr-2 text-right bg-zinc-50/50 dark:bg-zinc-900/30 border-r border-zinc-200/50 dark:border-white/5 font-mono text-xs text-zinc-300 dark:text-zinc-600 select-none overflow-hidden tabular-nums leading-relaxed shrink-0 cursor-default"
                >
                  {telemetry.lines > 0 &&
                    Array.from({ length: Math.min(telemetry.lines, 5000) }).map((_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                </div>

                {/* Text Area */}
                <textarea
                  ref={portalTextareaRef}
                  value={value}
                  onChange={(e) => onChange && onChange(e.target.value)}
                  onScroll={(e) => handleScroll(e, portalLineNumbersRef)}
                  onKeyDown={handleKeyDown}
                  onWheel={(e) => {
                    e.stopPropagation();
                    e.currentTarget.scrollTop += e.deltaY;
                  }}
                  onTouchMove={(e) => e.stopPropagation()}
                  readOnly={isReadOnly}
                  placeholder={placeholder}
                  spellCheck={false}
                  autoFocus
                  className={`w-full h-full min-h-0 p-4 font-mono text-xs sm:text-[13px] leading-relaxed bg-transparent text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 outline-none resize-none overflow-y-auto transition-colors ${
                    wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre overflow-x-auto'
                  }`}
                  style={{
                    tabSize: 2,
                  }}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default CodeWorkspace;
