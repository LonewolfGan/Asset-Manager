import React from 'react';
import { FileCode2 } from 'lucide-react';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { useLocale } from '@/hooks/use-locale';

interface HtmlResultPaneProps {
  wordWrap: boolean;
  hasContent: boolean;
  output: string;
}

export function HtmlResultPane({
  wordWrap,
  hasContent,
  output,
}: HtmlResultPaneProps) {
  const { isFr } = useLocale();
  const plainOutput = output || '';

  return (
    <div className="flex flex-col flex-1 h-full min-h-0">
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-zinc-50/20 dark:bg-zinc-900/10">
        {!hasContent ? (
          <div className="h-full min-h-[360px] flex flex-col items-center justify-center p-8 text-center text-zinc-400">
            <FileCode2 className="w-10 h-10 mb-2 stroke-[1.2] opacity-40" />
            <p className="text-xs text-zinc-500">
              {isFr
                ? 'Collez ou déposez votre code HTML pour commencer'
                : 'Paste or drop your HTML code to begin'}
            </p>
          </div>
        ) : (
          <StudioCodeEditor
            value={plainOutput}
            language="html"
            readOnly={true}
            wordWrap={wordWrap}
          />
        )}
      </div>
    </div>
  );
}
