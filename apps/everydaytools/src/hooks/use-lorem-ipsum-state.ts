import { useState, useEffect, useCallback, useRef } from 'react';
import { trackToolUsed } from '@/lib/analytics';
import { downloadText } from '@/lib/download';
import { consumeHandoffText } from '@/lib/file-handoff';
import {
  generateLoremBlocks,
  generateLoremText,
  calculateLoremStats,
  clampLoremCount,
  type LoremFlavor,
  type LoremUnit,
} from '@/lib/lorem-ipsum-logic';
import type { LoremPreset } from '@/lib/lorem-samples';
import {
  loremIpsumEngine,
  type LoremFormat,
} from '@/engine/engines/lorem-ipsum-engine';

export type { LoremFormat };

export function useLoremIpsumState() {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState<number>(3);
  const [flavor, setFlavor] = useState<LoremFlavor>('classic');
  const [format, setFormat] = useState<LoremFormat>('plain');
  const [startWithClassic, setStartWithClassic] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [seed, setSeed] = useState<number>(0);

  const initialOptions = { flavor: 'classic' as LoremFlavor, unit: 'paragraphs' as LoremUnit, count: 3, startWithClassic: true, format: 'plain' as LoremFormat };
  const [blocks, setBlocks] = useState<string[]>(() => generateLoremBlocks(initialOptions));
  const [fullText, setFullText] = useState<string>(() => generateLoremText(initialOptions));
  const [stats, setStats] = useState(() => calculateLoremStats(fullText));

  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  // Consume text handoff if redirected from another tool
  useEffect(() => {
    const text = consumeHandoffText();
    if (text && text.trim()) {
      const wordCount = text.trim().split(/\s+/).length;
      if (wordCount > 30) {
        setUnit('words');
        setCount(clampLoremCount(wordCount, 'words'));
      }
    }
  }, []);

  // Asynchronous execution via universal loremIpsumEngine
  useEffect(() => {
    const controller = new AbortController();
    loremIpsumEngine
      .execute(
        { flavor, unit, count, startWithClassic, format },
        { signal: controller.signal }
      )
      .then((res) => {
        setBlocks(res.data.blocks);
        setFullText(res.data.fullText);
        setStats(res.data.stats);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          // Fallback synchronous generation
          const payload = { flavor, unit, count, startWithClassic, format };
          const b = generateLoremBlocks(payload);
          const t = generateLoremText(payload);
          setBlocks(b);
          setFullText(t);
          setStats(calculateLoremStats(t));
        }
      });

    return () => controller.abort();
  }, [flavor, unit, count, startWithClassic, format, seed]);

  const handleRegenerate = useCallback(() => {
    setIsRefreshing(true);
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => setIsRefreshing(false), 240);
    setSeed((prev) => prev + 1);
    trackToolUsed('lorem-ipsum', `regenerate-${unit}-${count}-${flavor}-${format}`);
  }, [unit, count, flavor, format]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.tagName === 'BUTTON' ||
            target.closest('button') ||
            target.isContentEditable)
        ) {
          return;
        }
        e.preventDefault();
        handleRegenerate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleRegenerate]);

  const handleCountChange = useCallback(
    (delta: number) => {
      setCount((prev) => clampLoremCount(prev + delta, unit));
    },
    [unit]
  );

  const handleUnitSelect = useCallback(
    (newUnit: LoremUnit) => {
      setUnit(newUnit);
      if (newUnit === 'words') {
        if (count < 15) setCount(50);
      } else {
        if (count > 15) setCount(3);
      }
    },
    [count]
  );

  const handleApplyPreset = useCallback((preset: LoremPreset) => {
    setUnit(preset.unit);
    setCount(clampLoremCount(preset.count, preset.unit));
    setFlavor(preset.flavor);
    if (preset.format) {
      setFormat(preset.format);
    }
    setSeed((prev) => prev + 1);
    trackToolUsed('lorem-ipsum', `preset-${preset.id}`);
  }, []);

  const handleDownload = useCallback(
    (formatOverride?: LoremFormat) => {
      const activeFormat = formatOverride ?? format;
      const textToDownload =
        formatOverride && formatOverride !== format
          ? generateLoremText({
              flavor,
              unit,
              count,
              startWithClassic,
              format: formatOverride,
            })
          : fullText;
      const ext =
        activeFormat === 'html'
          ? 'html'
          : activeFormat === 'markdown'
          ? 'md'
          : activeFormat === 'json'
          ? 'json'
          : 'txt';
      const mime =
        activeFormat === 'html'
          ? 'text/html;charset=utf-8'
          : activeFormat === 'json'
          ? 'application/json;charset=utf-8'
          : activeFormat === 'markdown'
          ? 'text/markdown;charset=utf-8'
          : 'text/plain;charset=utf-8';
      downloadText(textToDownload, `lorem-ipsum-${flavor}-${unit}.${ext}`, mime);
      trackToolUsed('lorem-ipsum', `download-${activeFormat}`);
    },
    [fullText, format, flavor, unit, count, startWithClassic]
  );

  return {
    unit,
    count,
    flavor,
    format,
    startWithClassic,
    setCount,
    setFlavor,
    setFormat,
    setStartWithClassic,
    isRefreshing,
    blocks,
    fullText,
    stats,
    handleRegenerate,
    handleCountChange,
    handleUnitSelect,
    handleApplyPreset,
    handleDownload,
  };
}
