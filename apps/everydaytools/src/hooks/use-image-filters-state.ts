import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  type FilterSettings,
  DEFAULT_FILTER_SETTINGS,
  AESTHETIC_PRESETS,
  type AestheticPreset,
  isDefaultFilterSettings,
  buildCssFilterString,
} from '@/lib/image-filters-logic';
import {
  type OutputFormat,
  getFilterFormatOptions,
  interpolatePresetSettings,
} from '@/lib/image-filters-export';
import { useFilmstripScroll } from './use-filmstrip-scroll';
import { useFiltersKeyboard } from './use-filters-keyboard';

export function useImageFiltersState(inputFile: File | null, isFr: boolean = true) {
  const formatOptions = useMemo(() => getFilterFormatOptions(isFr), [isFr]);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);

  // Réglages des filtres et presets
  const [settings, setSettings] = useState<FilterSettings>({ ...DEFAULT_FILTER_SETTINGS });
  const [activePresetId, setActivePresetId] = useState<string>('original');
  const [presetIntensity, setPresetIntensity] = useState<number>(100);

  // Onglet console : 'presets' ou 'adjust'
  const [consoleTab, setConsoleTab] = useState<'presets' | 'adjust'>('presets');

  // Mode viewport : 'split' (CompareReveal) ou 'direct' (pleine vue avec maintien espace)
  const [viewMode, setViewMode] = useState<'split' | 'direct'>('split');
  const [isHoldingOriginal, setIsHoldingOriginal] = useState<boolean>(false);

  // États d'export
  const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/png');

  // Ruban de filmstrip via hook dédié
  const {
    filmstripRef,
    scrollState,
    setFilmstripRef,
    updateScrollState,
    scrollFilmstrip,
  } = useFilmstripScroll();

  const cssFilterString = useMemo(() => {
    return buildCssFilterString(settings);
  }, [settings]);

  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setOriginalDims(null);
      setSettings({ ...DEFAULT_FILTER_SETTINGS });
      setActivePresetId('original');
      setPresetIntensity(100);
      setIsHoldingOriginal(false);
      setIsExportMenuOpen(false);
      return;
    }

    const url = URL.createObjectURL(inputFile);
    setPreviewUrl(url);
    setSettings({ ...DEFAULT_FILTER_SETTINGS });
    setActivePresetId('original');
    setPresetIntensity(100);

    const img = new Image();
    img.onload = () => {
      setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [inputFile]);

  const handleSelectPreset = useCallback((preset: AestheticPreset) => {
    setActivePresetId(preset.id);
    setPresetIntensity(100);

    if (preset.id === 'original') {
      setSettings({ ...DEFAULT_FILTER_SETTINGS });
      return;
    }

    setSettings({
      ...DEFAULT_FILTER_SETTINGS,
      ...preset.settings,
    });
  }, []);

  const handleIntensityChange = useCallback(
    (val: number) => {
      setPresetIntensity(val);
      const preset = AESTHETIC_PRESETS.find((p) => p.id === activePresetId);
      if (!preset || preset.id === 'original') return;

      const interpolated = interpolatePresetSettings(preset, val);
      setSettings(interpolated);
    },
    [activePresetId]
  );

  const handleAdjustChannel = useCallback(
    <K extends keyof FilterSettings>(channel: K, value: FilterSettings[K]) => {
      setSettings((prev) => ({
        ...prev,
        [channel]: value,
      }));
      setActivePresetId('custom');
    },
    []
  );

  const handleResetChannel = useCallback((channel: keyof FilterSettings) => {
    setSettings((prev) => ({ ...prev, [channel]: DEFAULT_FILTER_SETTINGS[channel] }));
    setActivePresetId('custom');
  }, []);

  const handleResetAll = useCallback(() => {
    setSettings({ ...DEFAULT_FILTER_SETTINGS });
    setActivePresetId('original');
    setPresetIntensity(100);
  }, []);

  const handleResetState = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setOriginalDims(null);
    setSettings({ ...DEFAULT_FILTER_SETTINGS });
    setActivePresetId('original');
    setPresetIntensity(100);
    setIsHoldingOriginal(false);
    setIsExportMenuOpen(false);
  }, [previewUrl]);

  useFiltersKeyboard({
    viewMode,
    isExportMenuOpen,
    setIsHoldingOriginal,
    setIsExportMenuOpen,
    onResetAll: handleResetAll,
    onFullReset: handleResetState,
  });

  const hasModifications = useMemo(() => {
    return !isDefaultFilterSettings(settings);
  }, [settings]);

  return {
    previewUrl,
    originalDims,
    settings,
    activePresetId,
    presetIntensity,
    consoleTab,
    setConsoleTab,
    viewMode,
    setViewMode,
    isHoldingOriginal,
    setIsHoldingOriginal,
    isExportMenuOpen,
    setIsExportMenuOpen,
    outputFormat,
    setOutputFormat,
    filmstripRef,
    scrollState,
    setFilmstripRef,
    updateScrollState,
    scrollFilmstrip,
    cssFilterString,
    formatOptions,
    hasModifications,
    handleSelectPreset,
    handleIntensityChange,
    handleAdjustChannel,
    handleResetChannel,
    handleResetAll,
    handleResetState,
  };
}
