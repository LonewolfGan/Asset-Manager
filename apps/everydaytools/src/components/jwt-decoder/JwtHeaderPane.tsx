import React from 'react';
import { DecodedJwt } from '@/lib/jwt-logic';
import { JwtJsonView } from './JwtJsonView';

interface JwtHeaderPaneProps {
  isFr: boolean;
  decoded: DecodedJwt;
  copiedLabel?: string;
}

export const JwtHeaderPane: React.FC<JwtHeaderPaneProps> = ({
  isFr,
  decoded,
}) => {
  return (
    <div className="flex flex-col">
      <div className="h-9 px-4 bg-zinc-50/50 dark:bg-zinc-900/30 border-b border-zinc-200/80 dark:border-white/10 flex items-center justify-between text-xs">
        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
          {isFr ? 'En-tête (Header)' : 'Header'}
        </span>
      </div>

      <JwtJsonView
        obj={decoded.header}
        isPayload={false}
        decoded={decoded}
        isFr={isFr}
      />
    </div>
  );
};
