import { useState, useRef, useCallback, useEffect } from 'react';
import { trackToolUsed } from '@/lib/analytics';
import {
  speedTestEngine,
  type SpeedTestResultData,
} from '@/engine/engines/speed-test-engine';
import { type SpeedTestAssessment } from '@/lib/speed-test-logic';
import {
  measurePingAndJitter,
  measureDownloadSpeed,
  measureUploadSpeed,
} from '@/lib/speed-test-network-runner';

export type TestPhase =
  | 'idle'
  | 'ping'
  | 'download'
  | 'upload'
  | 'complete'
  | 'error';

export interface UseSpeedTestStateReturn {
  phase: TestPhase;
  currentSpeed: number;
  ping: number | null;
  jitter: number | null;
  downloadSpeed: number | null;
  uploadSpeed: number | null;
  assessment: SpeedTestAssessment | null;
  waveform: number[];
  errorMessage: string | null;
  runTest: () => Promise<void>;
  cancelTest: () => void;
  getSummaryText: () => string;
}

export function useSpeedTestState(isFr: boolean): UseSpeedTestStateReturn {
  const [phase, setPhase] = useState<TestPhase>('idle');
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  const [ping, setPing] = useState<number | null>(null);
  const [jitter, setJitter] = useState<number | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null);
  const [uploadSpeed, setUploadSpeed] = useState<number | null>(null);
  const [assessment, setAssessment] = useState<SpeedTestAssessment | null>(null);
  const [waveform, setWaveform] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const cancelTest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setPhase('idle');
    setCurrentSpeed(0);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  const runTest = useCallback(async () => {
    cancelTest();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    setPhase('ping');
    setCurrentSpeed(0);
    setPing(null);
    setJitter(null);
    setDownloadSpeed(null);
    setUploadSpeed(null);
    setAssessment(null);
    setWaveform([]);
    setErrorMessage(null);

    trackToolUsed('speed-test', 'calculators');

    try {
      // 1. PING & JITTER
      const { ping: finalPing, jitter: finalJitter } =
        await measurePingAndJitter(ac, (currentAvg) => setPing(currentAvg));
      setPing(finalPing);
      setJitter(finalJitter);

      // 2. DOWNLOAD BANDWIDTH
      setPhase('download');
      const wavePoints: number[] = [];
      const finalDownloadMbps = await measureDownloadSpeed(
        ac,
        (instantMbps) => {
          setCurrentSpeed(instantMbps);
          wavePoints.push(instantMbps);
          setWaveform([...wavePoints.slice(-25)]);
        }
      );

      setDownloadSpeed(finalDownloadMbps);
      setCurrentSpeed(finalDownloadMbps);

      // 3. UPLOAD BANDWIDTH
      setPhase('upload');
      setCurrentSpeed(0);
      const finalUploadMbps = await measureUploadSpeed(
        ac,
        finalDownloadMbps,
        (instantMbps) => {
          setCurrentSpeed(instantMbps);
          wavePoints.push(instantMbps);
          setWaveform([...wavePoints.slice(-25)]);
        }
      );

      setUploadSpeed(finalUploadMbps);
      setCurrentSpeed(finalUploadMbps);

      // 4. NETWORK QUALITY EVALUATION VIA SPEED TEST ENGINE
      const evaluation: SpeedTestResultData = speedTestEngine.executeSync(
        {
          mockMetrics: {
            downloadMbps: finalDownloadMbps,
            uploadMbps: finalUploadMbps,
            pingMs: finalPing,
            jitterMs: finalJitter,
          },
        },
        { isFr }
      );

      setAssessment(evaluation.assessment);
      setPhase('complete');
    } catch (err: unknown) {
      if (
        ac.signal.aborted ||
        (err instanceof Error && err.message === 'Aborted')
      )
        return;
      setPhase('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isFr
          ? 'Impossible de compléter le test de connexion. Vérifiez votre accès internet.'
          : 'Unable to complete network speed benchmark. Please check your internet connection.'
      );
    } finally {
      abortControllerRef.current = null;
    }
  }, [cancelTest, isFr]);

  const getSummaryText = useCallback(() => {
    const evaluation = speedTestEngine.executeSync(
      {
        mockMetrics: {
          downloadMbps: downloadSpeed ?? 0,
          uploadMbps: uploadSpeed ?? 0,
          pingMs: ping ?? 0,
          jitterMs: jitter ?? 0,
        },
      },
      { isFr }
    );
    return evaluation.reportSummary;
  }, [downloadSpeed, uploadSpeed, ping, jitter, isFr]);

  return {
    phase,
    currentSpeed,
    ping,
    jitter,
    downloadSpeed,
    uploadSpeed,
    assessment,
    waveform,
    errorMessage,
    runTest,
    cancelTest,
    getSummaryText,
  };
}
