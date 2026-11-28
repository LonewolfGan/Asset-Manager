import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import type { PaneUploadTriggerProps } from './types';

export const PaneUploadTrigger: React.FC<PaneUploadTriggerProps> = ({
  onFileSelect,
  accept = '*/*',
  label = 'Importer',
  tooltipLabel,
  icon,
  disabled = false,
  className = '',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
      e.target.value = '';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLLabelElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      inputRef.current?.click();
    }
  };

  return (
    <label
      role="button"
      aria-label={tooltipLabel || label}
      title={tooltipLabel || label}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={handleKeyDown}
      className={`group inline-flex items-center gap-1.5 h-7 px-2 sm:px-2.5 rounded-md text-xs font-medium transition-colors select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 ${
        disabled
          ? 'opacity-40 pointer-events-none cursor-not-allowed text-zinc-400 dark:text-zinc-600'
          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] cursor-pointer'
      } ${className}`}
    >
      {icon ? (
        icon
      ) : (
        <Upload className="w-3.5 h-3.5 shrink-0 text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
      )}
      <span className="hidden sm:inline">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleFileChange}
        className="sr-only"
        tabIndex={-1}
      />
    </label>
  );
};
