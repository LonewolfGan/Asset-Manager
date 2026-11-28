import React from 'react';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import type { AiScrubberWorkflow } from '@/hooks/use-ai-scrubber-workflow';

export interface AiScrubberInputPaneProps {
  workflow: AiScrubberWorkflow;
  isFr: boolean;
  placeholder?: string;
}

export function AiScrubberInputPane({
  workflow,
  isFr,
  placeholder,
}: AiScrubberInputPaneProps) {
  const { inputText, setInputText, wordWrap } = workflow;

  return (
    <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden">
      <StudioCodeEditor
        value={inputText}
        onChange={setInputText}
        wordWrap={wordWrap}
        placeholder={
          placeholder ??
          (isFr
            ? 'Collez ou déposez votre texte ici (prompt, réponse IA, article, document)...'
            : 'Paste or drop your text here (prompt, AI output, article)...')
        }
      />
    </div>
  );
}
