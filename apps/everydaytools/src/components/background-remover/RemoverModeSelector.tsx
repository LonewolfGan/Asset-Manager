import React from 'react';
import { Scan, Type, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BackgroundRemovalMode } from '@/lib/background-remover-logic';

interface RemoverModeSelectorProps {
  currentMode: BackgroundRemovalMode;
  onModeChange: (mode: BackgroundRemovalMode) => void;
  disabled?: boolean;
  isFr: boolean;
  className?: string;
}

export function RemoverModeSelector({
  currentMode,
  onModeChange,
  disabled = false,
  isFr,
  className,
}: RemoverModeSelectorProps) {
  const modes: {
    id: BackgroundRemovalMode;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'auto',
      label: 'Auto',
      description: isFr ? 'Détection automatique' : 'Smart auto-detection',
      icon: Scan,
    },
    {
      id: 'logo',
      label: isFr ? 'Logo & Texte' : 'Logo & Text',
      description: isFr ? 'Fond uni, bannières, texte' : 'Solid colors, typography',
      icon: Type,
    },
    {
      id: 'photo',
      label: isFr ? 'Photo' : 'Photo',
      description: isFr ? 'Portraits, objets complexes' : 'Portraits, complex scenes',
      icon: Camera,
    },
  ];

  return (
    <div
      role="radiogroup"
      aria-label={isFr ? "Mode de détourage" : "Removal mode"}
      className={cn(
        'inline-flex items-center gap-1 p-1 bg-zinc-100/90 dark:bg-zinc-800/90 rounded-lg border border-zinc-200/80 dark:border-white/10 shadow-xs transition-opacity',
        disabled && 'opacity-60 pointer-events-none',
        className
      )}
    >
      {modes.map((m) => {
        const Icon = m.icon;
        const isSelected = currentMode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onModeChange(m.id)}
            title={m.description}
            className={cn(
              'group relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 select-none',
              disabled ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]',
              isSelected
                ? 'bg-white dark:bg-zinc-700 text-zinc-950 dark:text-zinc-50 shadow-xs font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/5'
            )}
          >
            <Icon
              className={cn(
                'w-3.5 h-3.5 transition-colors',
                isSelected
                  ? 'text-zinc-950 dark:text-zinc-50'
                  : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200'
              )}
            />
            <span>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
