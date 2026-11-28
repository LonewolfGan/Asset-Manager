import React from 'react';
import { Type, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import type {
  WatermarkConfig,
  NinePointPosition,
  FontOption,
} from '@/lib/watermark-logic';
import { WatermarkPlacementSection } from './WatermarkPlacementSection';
import { WatermarkAppearanceSection } from './WatermarkAppearanceSection';

interface WatermarkControlPanelProps {
  config: WatermarkConfig;
  setConfig: React.Dispatch<React.SetStateAction<WatermarkConfig>>;
  onTogglePosition: (posId: NinePointPosition) => void;
  selectedFont: FontOption;
  colorSwatches: Array<{ hex: string; label: string }>;
  isFr: boolean;
}

export function WatermarkControlPanel({
  config,
  setConfig,
  onTogglePosition,
  selectedFont,
  colorSwatches,
  isFr,
}: WatermarkControlPanelProps) {
  const textPresets = isFr
    ? [
        '© EverydayTools',
        '© Copyright',
        'CONFIDENTIEL',
        'ÉCHANTILLON',
        'BROUILLON',
        'NE PAS DIFFUSER',
        'SOUS EMBARGO',
      ]
    : [
        '© EverydayTools',
        '© Copyright',
        'CONFIDENTIAL',
        'SAMPLE',
        'DRAFT',
        'DO NOT DISTRIBUTE',
        'UNDER EMBARGO',
      ];

  return (
    <div className="lg:col-span-4 space-y-5 pt-1">
      {/* SECTION A : TEXTE & MENTIONS EXPRESS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-[#FF6B35]" />
            <span>{isFr ? 'Contenu du filigrane' : 'Watermark content'}</span>
          </span>

          {/* Menu déroulant compact et élégant pour les modèles / mentions légales */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-testid="watermark-presets-trigger"
                  className="flex items-center gap-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer select-none"
                >
                  <span>{isFr ? 'Modèles' : 'Presets'}</span>
                  <ChevronDown className="w-3 h-3 text-zinc-400" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 p-1">
                <DropdownMenuLabel className="text-[10px] uppercase font-semibold text-zinc-400 dark:text-zinc-500 px-2 py-1">
                  {isFr ? 'Mentions types' : 'Standard templates'}
                </DropdownMenuLabel>
                {textPresets.map((preset) => (
                  <DropdownMenuItem
                    key={preset}
                    onClick={() => setConfig((prev) => ({ ...prev, text: preset }))}
                    className="text-xs cursor-pointer rounded-md py-1.5 px-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {preset}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
              {config.text.length}/100
            </span>
          </div>
        </div>

        <div className="relative">
          <input
            type="text"
            value={config.text}
            maxLength={100}
            placeholder={isFr ? 'Saisir votre texte...' : 'Enter your text...'}
            onChange={(e) => setConfig((prev) => ({ ...prev, text: e.target.value }))}
            className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/90 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
          />
        </div>
      </div>

      {/* SECTION B & C : POSITIONNEMENT & INCLINAISON */}
      <WatermarkPlacementSection
        config={config}
        setConfig={setConfig}
        onTogglePosition={onTogglePosition}
        isFr={isFr}
      />

      {/* SECTION D & E : TYPOGRAPHIE & APPARENCE */}
      <WatermarkAppearanceSection
        config={config}
        setConfig={setConfig}
        selectedFont={selectedFont}
        colorSwatches={colorSwatches}
        isFr={isFr}
      />
    </div>
  );
}
