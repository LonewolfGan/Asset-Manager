import React from 'react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { useLocale } from '@/hooks/use-locale';
import { usePasswordSpeech } from '@/hooks/use-password-speech';
import { usePasswordGeneratorState } from '@/hooks/use-password-generator-state';
import {
  PasswordHeroStage,
  PasswordControlsDeck,
  PasswordHandoffShortcuts,
  PasswordTesterSection,
} from '@/components/password-generator';
import { setHandoffText } from '@/lib/file-handoff';
import { useLocation } from 'wouter';

export default function PasswordGenerator() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';
  const pg = t.passwordGenerator;

  const { isSpeaking, speakPassword, stopSpeaking } = usePasswordSpeech({ isFr });

  const [, setLocation] = useLocation();
  const [testPassword, setTestPassword] = React.useState('');

  const state = usePasswordGeneratorState({
    onStopSpeaking: stopSpeaking,
    isFr,
    labels: pg.strength,
  });

  const titleText = t.tools['password-generator']?.title ?? 'Password Generator';
  const descText = t.tools['password-generator']?.description ?? 'Generate strong, secure passwords instantly in your browser.';

  const handleSendToHash = () => {
    if (!state.password) return;
    setHandoffText(state.password);
    setLocation('/hash-generator');
  };

  const handleSendToQr = () => {
    if (!state.password) return;
    setHandoffText(state.password);
    setLocation('/qr-code-generator');
  };
  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home ?? 'Home', t.nav.breadcrumb.calculators ?? 'Calculators', titleText]}
      title={titleText}
      description={descText}
      seoSlug="password-generator"
    >
      <div className="w-full flex flex-col gap-10 py-2">
        <PasswordHeroStage
          password={state.password}
          textSizeClass={state.textSizeClass}
          strengthInfo={state.strengthInfo}
          entropyBits={state.entropyBits}
          crackTime={state.crackTime}
          isSpinning={state.isSpinning}
          regenerate={state.regenerate}
          undo={state.undo}
          redo={state.redo}
          canUndo={state.canUndo}
          canRedo={state.canRedo}
          mode={state.mode}
          pronounceable={state.pronounceable}
          isSpeaking={isSpeaking}
          speakPassword={speakPassword}
          isFr={isFr}
          regenerateLabel={pg.regenerate}
          copyLabel={pg.copy}
          copiedLabel={t.common.copied}
        />

        <PasswordHandoffShortcuts isFr={isFr} onSendToHash={handleSendToHash} onSendToQr={handleSendToQr} />
        <PasswordControlsDeck
          mode={state.mode} onModeChange={state.setMode}
          activePresetId={state.activePresetId} onSelectPreset={state.applyPreset}
          length={state.length} onLengthChange={state.setLength}
          uppercase={state.uppercase} onUppercaseChange={state.setUppercase}
          lowercase={state.lowercase} onLowercaseChange={state.setLowercase}
          numbers={state.numbers} onNumbersChange={state.setNumbers}
          symbols={state.symbols} onSymbolsChange={state.setSymbols}
          excludeAmbiguous={state.excludeAmbiguous} onExcludeAmbiguousChange={state.setExcludeAmbiguous}
          pronounceable={state.pronounceable} onPronounceableChange={state.setPronounceable}
          isSpeaking={isSpeaking} onSpeak={() => speakPassword(state.password)} onStopSpeaking={stopSpeaking}
          lengthLabel={pg.length} uppercaseLabel={pg.uppercase} lowercaseLabel={pg.lowercase}
          numbersLabel={pg.numbers} symbolsLabel={pg.symbols} pronounceableLabel={pg.pronounceable}
          wordCount={state.wordCount} onWordCountChange={state.setWordCount}
          separator={state.separator} onSeparatorChange={state.setSeparator}
          capitalizeWords={state.capitalizeWords} onCapitalizeWordsChange={state.setCapitalizeWords}
          includeNumberInPassphrase={state.includeNumberInPassphrase}
          onIncludeNumberInPassphraseChange={state.setIncludeNumberInPassphrase}
          isFr={isFr}
        />
        <PasswordTesterSection
          value={testPassword}
          onChange={setTestPassword}
          onGenerate={state.regenerate}
          isFr={isFr}
        />
      </div>
    </ToolPageLayout>
  );
}
