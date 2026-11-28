import React from 'react';
import { StudioWorkbenchSplit } from '@workspace/ui/workspace';
import { DecodedJwt } from '@/lib/jwt-logic';
import { JwtTokenStats } from '@/lib/jwt-export-logic';
import { VerificationState } from '@/hooks/use-jwt-decoder-workflow';
import { JwtInputPane } from './JwtInputPane';
import { JwtHeaderPane } from './JwtHeaderPane';
import { JwtPayloadPane } from './JwtPayloadPane';
import { JwtSignaturePane } from './JwtSignaturePane';

interface JwtWorkbenchProps {
  isFr: boolean;
  tokenInput: string;
  hasToken: boolean;
  decoded: DecodedJwt;
  stats: JwtTokenStats;
  isDragging: boolean;
  setIsDragging: (dragging: boolean) => void;
  onUpdateToken: (val: string) => void;
  onFileUpload: (file: File) => void;
  copiedLabel?: string;
  verificationResult: VerificationState;
  secretKey: string;
  setSecretKey: (secret: string) => void;
  showSecret: boolean;
  setShowSecret: (show: boolean) => void;
  isBase64Secret: boolean;
  setIsBase64Secret: (base64: boolean) => void;
  wordWrap?: boolean;
  setWordWrap?: (wrap: boolean) => void;
  editorHeight?: number;
  onHeightChange?: (h: number) => void;
}

export const JwtWorkbench: React.FC<JwtWorkbenchProps> = ({
  isFr,
  tokenInput,
  hasToken,
  decoded,
  stats,
  isDragging,
  setIsDragging,
  onUpdateToken,
  onFileUpload,
  verificationResult,
  secretKey,
  setSecretKey,
  showSecret,
  setShowSecret,
  isBase64Secret,
  setIsBase64Secret,
}) => {
  const sourceMetrics = hasToken
    ? `${stats.chars} ${isFr ? 'car.' : 'chars'} · ${stats.bytes} ${isFr ? 'octets' : 'bytes'}`
    : undefined;

  const outputMetrics = hasToken
    ? decoded.valid
      ? isFr ? 'Structure valide' : 'Valid structure'
      : isFr ? 'Invalide' : 'Invalid'
    : undefined;

  return (
    <StudioWorkbenchSplit
      sourceTitle={isFr ? 'Jeton Encodé' : 'Encoded Token'}
      sourceMetrics={sourceMetrics}
      sourceMobileLabel={isFr ? 'Jeton encodé' : 'Encoded token'}
      outputMobileLabel={isFr ? 'Jeton décodé' : 'Decoded token'}
      sourceUpload={{
        onFileSelect: onFileUpload,
        accept: '.jwt,.txt',
        label: isFr ? 'Importer .jwt' : 'Import .jwt',
      }}
      sourceWrap={undefined}
      outputTitle={isFr ? 'Jeton Décodé' : 'Decoded Token'}
      outputMetrics={outputMetrics}
      outputWrap={undefined}
      outputCopy={undefined}
      height={540}
      mobileLayout="tabs"
      isDragOver={isDragging}
      dragMessage={isFr ? 'Déposez votre jeton JWT ici' : 'Drop your JWT token here'}
      onDragOver={() => setIsDragging(true)}
      onDragLeave={() => setIsDragging(false)}
      onDropFile={onFileUpload}
      isFr={isFr}
      className="w-full"
      sourceContent={
        <JwtInputPane
          isFr={isFr}
          tokenInput={tokenInput}
          hasToken={hasToken}
          decoded={decoded}
          stats={stats}
          wordWrap={true}
          isDragging={isDragging}
          setIsDragging={setIsDragging}
          onUpdateToken={onUpdateToken}
          onFileUpload={onFileUpload}
          hideHeader={true}
        />
      }
      outputContent={
        <div className="flex flex-col divide-y divide-zinc-200/80 dark:divide-white/10">
          <JwtHeaderPane isFr={isFr} decoded={decoded} />
          <JwtPayloadPane isFr={isFr} decoded={decoded} />
          <JwtSignaturePane
            isFr={isFr}
            algorithm={decoded.algorithm}
            verificationResult={verificationResult}
            secretKey={secretKey}
            setSecretKey={setSecretKey}
            showSecret={showSecret}
            setShowSecret={setShowSecret}
            isBase64Secret={isBase64Secret}
            setIsBase64Secret={setIsBase64Secret}
          />
        </div>
      }
    />
  );
};
