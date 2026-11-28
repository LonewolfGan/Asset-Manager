import React from 'react';
import { FileCode2 } from 'lucide-react';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';

export interface CssOutputPanelProps {
  output?: string;
  wordWrap: boolean;
  hasContent: boolean;
  isFr: boolean;
}

export function CssOutputPanel({
  output = '',
  wordWrap,
  hasContent,
  isFr,
}: CssOutputPanelProps) {
  if (!hasContent) {
    return (
      <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
        <FileCode2 className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
        <p className="text-xs text-zinc-500">
          {isFr
            ? 'Collez ou déposez votre feuille de style CSS pour commencer'
            : 'Paste or drop your CSS stylesheet to begin'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 h-full flex flex-col overflow-hidden bg-zinc-50/20 dark:bg-zinc-900/10">
      <StudioCodeEditor
        value={output}
        language="css"
        readOnly={true}
        wordWrap={wordWrap}
      />
    </div>
  );
}
