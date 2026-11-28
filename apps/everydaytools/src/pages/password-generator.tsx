import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { usePasswordSpeech } from '@/hooks/use-password-speech';
import { usePasswordGeneratorWorkflow } from '@/hooks/use-password-generator-workflow';
import {
  PasswordHeroStage,
  PasswordControlsDeck,
} from '@/components/password-generator';

export default function PasswordGenerator() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';
  const pg = t.passwordGenerator;

  const { isSpeaking, speakPassword, stopSpeaking } = usePasswordSpeech({ isFr });

  const {
    mode,
    setMode,
    activePresetId,
    applyPreset,
    length,
    setLength,
    uppercase,
    setUppercase,
    lowercase,
    setLowercase,
    numbers,
    setNumbers,
    symbols,
    setSymbols,
    excludeAmbiguous,
    setExcludeAmbiguous,
    pronounceable,
    setPronounceable,
    wordCount,
    setWordCount,
    separator,
    setSeparator,
    capitalizeWords,
    setCapitalizeWords,
    includeNumberInPassphrase,
    setIncludeNumberInPassphrase,
    password,
    isSpinning,
    regenerate,
    strengthInfo,
    textSizeClass,
  } = usePasswordGeneratorWorkflow({
    onStopSpeaking: stopSpeaking,
    isFr,
    labels: pg.strength,
  });

  const titleText = t.tools['password-generator']?.title ?? 'Password Generator';
  const descText =
    t.tools['password-generator']?.description ??
    'Generate strong, secure passwords instantly in your browser.';

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav.breadcrumb.home ?? 'Home',
        t.nav.breadcrumb.calculators ?? 'Calculators',
        titleText,
      ]}
      title={titleText}
      description={descText}
      seoSlug="password-generator"
    >
      <div className="w-full flex flex-col gap-10 py-2">
        {/* 1. HERO READOUT STAGE (Open, Monolithic, Floating) */}
        <PasswordHeroStage
          password={password}
          textSizeClass={textSizeClass}
          strengthInfo={strengthInfo}
          isSpinning={isSpinning}
          regenerate={regenerate}
          mode={mode}
          pronounceable={pronounceable}
          isSpeaking={isSpeaking}
          speakPassword={speakPassword}
          isFr={isFr}
          regenerateLabel={pg.regenerate}
          copyLabel={pg.copy}
          copiedLabel={t.common.copied}
        />

        {/* 2. CONTROLS DECK WITH SECURITY PRESETS */}
        <PasswordControlsDeck
          mode={mode}
          onModeChange={setMode}
          activePresetId={activePresetId}
          onSelectPreset={applyPreset}
          length={length}
          onLengthChange={setLength}
          uppercase={uppercase}
          onUppercaseChange={setUppercase}
          lowercase={lowercase}
          onLowercaseChange={setLowercase}
          numbers={numbers}
          onNumbersChange={setNumbers}
          symbols={symbols}
          onSymbolsChange={setSymbols}
          excludeAmbiguous={excludeAmbiguous}
          onExcludeAmbiguousChange={setExcludeAmbiguous}
          pronounceable={pronounceable}
          onPronounceableChange={setPronounceable}
          isSpeaking={isSpeaking}
          onSpeak={() => speakPassword(password)}
          onStopSpeaking={stopSpeaking}
          lengthLabel={pg.length}
          uppercaseLabel={pg.uppercase}
          lowercaseLabel={pg.lowercase}
          numbersLabel={pg.numbers}
          symbolsLabel={pg.symbols}
          pronounceableLabel={pg.pronounceable}
          wordCount={wordCount}
          onWordCountChange={setWordCount}
          separator={separator}
          onSeparatorChange={setSeparator}
          capitalizeWords={capitalizeWords}
          onCapitalizeWordsChange={setCapitalizeWords}
          includeNumberInPassphrase={includeNumberInPassphrase}
          onIncludeNumberInPassphraseChange={setIncludeNumberInPassphrase}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
