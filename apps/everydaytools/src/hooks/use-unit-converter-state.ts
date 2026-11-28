import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { UNIT_CATEGORIES } from '@/config/units.config';
import { useLocale } from '@/hooks/use-locale';
import { trackToolUsed } from '@/lib/analytics';
import { getUnitSystem } from '@/lib/unit-systems';
import {
  getFormulaExplanation,
  getPopularPresetsForCategory,
  convertUnits,
  type PopularUnitPreset,
} from '@/lib/unit-converter-logic';
import {
  unitConverterEngine,
  type UnitConverterResultData,
} from '@/engine/engines/unit-converter-engine';
import { consumeHandoffText } from '@/lib/file-handoff';

export function useUnitConverterState() {
  const { t, locale, isFr } = useLocale();

  const [activeCategory, setActiveCategory] = useState(UNIT_CATEGORIES[0].id);
  const category = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === activeCategory) || UNIT_CATEGORIES[0],
    [activeCategory]
  );

  const [fromUnit, setFromUnit] = useState(category.units[0].id);
  const [toUnit, setToUnit] = useState(category.units[1]?.id ?? category.units[0].id);

  const [fromValue, setFromValue] = useState('1');
  const [toValue, setToValue] = useState('');

  const [isSwapping, setIsSwapping] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isTypingToRef = useRef(false);

  useEffect(() => {
    const text = consumeHandoffText();
    if (text) {
      const cleaned = text.replace(',', '.').trim();
      if (cleaned && !isNaN(Number(cleaned))) {
        setFromValue(cleaned);
      }
    }
  }, []);

  const [pickerModal, setPickerModal] = useState<{
    isOpen: boolean;
    target: 'from' | 'to';
  }>({
    isOpen: false,
    target: 'from',
  });

  useEffect(() => {
    const defaultFrom = category.units[0].id;
    const defaultTo = category.units[1] ? category.units[1].id : category.units[0].id;
    setFromUnit(defaultFrom);
    setToUnit(defaultTo);
    trackToolUsed('unit-converter', 'calculators');
  }, [activeCategory, category]);

  // Execute engine conversion
  useEffect(() => {
    if (isTypingToRef.current) {
      isTypingToRef.current = false;
      return;
    }
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    unitConverterEngine
      .execute(
        {
          value: fromValue,
          sourceUnitId: fromUnit,
          targetUnitId: toUnit,
          categoryId: activeCategory,
          locale,
        },
        {
          signal: controller.signal,
          isFr,
        }
      )
      .then((res) => {
        if (!controller.signal.aborted) {
          setToValue(res.data.convertedValue);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          // Instant sync fallback
          setToValue(convertUnits(fromValue, fromUnit, toUnit, category.units, locale));
        }
      });

    return () => {
      controller.abort();
    };
  }, [fromValue, fromUnit, toUnit, activeCategory, category.units, locale, isFr]);

  const handleFromChange = useCallback(
    (newVal: string) => {
      isTypingToRef.current = false;
      setFromValue(newVal);
      // Synchronous immediate update for fluid UI typing
      setToValue(convertUnits(newVal, fromUnit, toUnit, category.units, locale));
    },
    [fromUnit, toUnit, category.units, locale]
  );

  const handleToChange = useCallback(
    (newVal: string) => {
      isTypingToRef.current = true;
      setToValue(newVal);
      // Inverse synchronous immediate update
      setFromValue(convertUnits(newVal, toUnit, fromUnit, category.units, locale));
    },
    [fromUnit, toUnit, category.units, locale]
  );

  const handleSwap = useCallback(() => {
    isTypingToRef.current = false;
    setIsSwapping(true);
    const prevFromUnit = fromUnit;
    const prevToUnit = toUnit;
    const prevFromVal = fromValue;
    const prevToVal = toValue;

    setFromUnit(prevToUnit);
    setToUnit(prevFromUnit);
    setFromValue(prevToVal || '1');
    setToValue(prevFromVal);

    setTimeout(() => setIsSwapping(false), 200);
  }, [fromUnit, toUnit, fromValue, toValue]);

  const handleSelectUnit = useCallback(
    (unitId: string) => {
      if (pickerModal.target === 'from') {
        if (unitId === toUnit) {
          setToUnit(fromUnit);
        }
        setFromUnit(unitId);
      } else {
        if (unitId === fromUnit) {
          setFromUnit(toUnit);
        }
        setToUnit(unitId);
      }
      setPickerModal((prev) => ({ ...prev, isOpen: false }));
    },
    [pickerModal.target, fromUnit, toUnit]
  );

  const fromDef = useMemo(
    () => category.units.find((u) => u.id === fromUnit) || category.units[0],
    [category.units, fromUnit]
  );

  const toDef = useMemo(
    () => category.units.find((u) => u.id === toUnit) || category.units[1] || category.units[0],
    [category.units, toUnit]
  );

  const directRateStr = useMemo(
    () => convertUnits('1', fromUnit, toUnit, category.units, locale),
    [fromUnit, toUnit, category.units, locale]
  );

  const formulaExplanation = useMemo(
    () =>
      getFormulaExplanation(
        activeCategory,
        fromUnit,
        toUnit,
        fromDef.symbol,
        toDef.symbol,
        directRateStr
      ),
    [activeCategory, fromUnit, toUnit, fromDef.symbol, toDef.symbol, directRateStr]
  );

  const fromSystem = useMemo(() => getUnitSystem(fromDef.id), [fromDef.id]);
  const toSystem = useMemo(() => getUnitSystem(toDef.id), [toDef.id]);

  const openPickerModal = useCallback((target: 'from' | 'to') => {
    setPickerModal({ isOpen: true, target });
  }, []);

  const closePickerModal = useCallback(() => {
    setPickerModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const popularPresets = useMemo(
    () => getPopularPresetsForCategory(activeCategory),
    [activeCategory]
  );

  const applyPopularPreset = useCallback((preset: PopularUnitPreset) => {
    setFromUnit(preset.fromUnit);
    setToUnit(preset.toUnit);
  }, []);

  return {
    t,
    isFr,
    activeCategory,
    setActiveCategory,
    category,
    fromUnit,
    toUnit,
    fromValue,
    toValue,
    isSwapping,
    pickerModal,
    fromDef,
    toDef,
    fromSystem,
    toSystem,
    formulaExplanation,
    popularPresets,
    applyPopularPreset,
    handleFromChange,
    handleToChange,
    handleSwap,
    handleSelectUnit,
    openPickerModal,
    closePickerModal,
  };
}
