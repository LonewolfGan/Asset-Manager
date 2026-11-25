import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  assessNetworkQuality,
  type SpeedTestAssessment,
} from '@/lib/speed-test-logic';
import { formatSpeedReportSummary } from '@/lib/speed-test-dial-logic';
import {
  measurePingAndJitter,
  measureDownloadSpeed,
  measureUploadSpeed,
} from '@/lib/speed-test-network-runner';

export interface SpeedTestMetricsInput {
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
  jitterMs: number;
}

export interface SpeedTestEngineInput {
  mockMetrics?: SpeedTestMetricsInput;
  filename?: string;
  format?: 'json' | 'text';
}

export interface SpeedTestExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
  format?: 'json' | 'text';
  onPhaseChange?: (phase: 'ping' | 'download' | 'upload' | 'complete') => void;
  onSpeedTick?: (instantMbps: number) => void;
  onPingTick?: (instantPing: number) => void;
}

export interface SpeedTestResultData {
  downloadMbps: number;
  uploadMbps: number;
  pingMs: number;
  jitterMs: number;
  assessment: SpeedTestAssessment;
  reportSummary: string;
  blob?: Blob;
}

export class SpeedTestEngine
  implements
    ToolEngineContract<
      SpeedTestEngineInput,
      SpeedTestExecuteOptions,
      SpeedTestResultData
    >
{
  readonly id = 'speed-test';
  readonly name = 'Universal Carrier-Grade Network Speed & Latency Benchmark Engine';
  readonly description =
    'Browser-native carrier-grade network performance benchmark measuring download bandwidth, upload throughput, ping latency, and jitter with multi-tier streaming and suitability diagnostics';

  exportReportBlob(data: SpeedTestResultData, format: 'json' | 'text' = 'json'): Blob {
    if (format === 'text') {
      return new Blob([data.reportSummary], { type: 'text/plain;charset=utf-8' });
    }
    const jsonStr = JSON.stringify({ ...data, timestamp: new Date().toISOString() }, null, 2);
    return new Blob([jsonStr], { type: 'application/json' });
  }

  executeSync(
    input: SpeedTestEngineInput = {},
    options: SpeedTestExecuteOptions = {}
  ): SpeedTestResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const isFr = Boolean(options.isFr);
    const metrics: SpeedTestMetricsInput = input.mockMetrics ?? {
      downloadMbps: 0,
      uploadMbps: 0,
      pingMs: 0,
      jitterMs: 0,
    };

    const assessment = assessNetworkQuality(metrics);
    const reportSummary = formatSpeedReportSummary({
      downloadSpeed: metrics.downloadMbps,
      uploadSpeed: metrics.uploadMbps,
      ping: metrics.pingMs,
      jitter: metrics.jitterMs,
      streamingMaxResolution: assessment.streamingMaxResolution,
      gamingRating: assessment.suitability.gaming.rating,
      isFr,
    });

    return {
      downloadMbps: metrics.downloadMbps,
      uploadMbps: metrics.uploadMbps,
      pingMs: metrics.pingMs,
      jitterMs: metrics.jitterMs,
      assessment,
      reportSummary,
    };
  }

  async execute(
    input: SpeedTestEngineInput = {},
    options: SpeedTestExecuteOptions = {}
  ): Promise<ToolResult<SpeedTestResultData>> {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({ percent: 5, stage: 'init' });

    let finalPing = 0;
    let finalJitter = 0;
    let finalDownload = 0;
    let finalUpload = 0;

    if (input.mockMetrics) {
      finalPing = input.mockMetrics.pingMs;
      finalJitter = input.mockMetrics.jitterMs;
      finalDownload = input.mockMetrics.downloadMbps;
      finalUpload = input.mockMetrics.uploadMbps;
      options.onProgress?.({ percent: 100, stage: 'complete' });
    } else {
      const ac = new AbortController();
      if (options.signal) {
        if (options.signal.aborted) {
          ac.abort();
          throw new DOMException('Operation was aborted', 'AbortError');
        }
        options.signal.addEventListener('abort', () => ac.abort(), { once: true });
      }

      options.onPhaseChange?.('ping');
      options.onProgress?.({ percent: 15, stage: 'ping' });
      const pingRes = await measurePingAndJitter(ac, options.onPingTick);
      finalPing = pingRes.ping;
      finalJitter = pingRes.jitter;

      options.onPhaseChange?.('download');
      options.onProgress?.({ percent: 40, stage: 'download' });
      finalDownload = await measureDownloadSpeed(ac, (m) => options.onSpeedTick?.(m));

      options.onPhaseChange?.('upload');
      options.onProgress?.({ percent: 75, stage: 'upload' });
      finalUpload = await measureUploadSpeed(ac, finalDownload, (m) => options.onSpeedTick?.(m));

      options.onPhaseChange?.('complete');
      options.onProgress?.({ percent: 100, stage: 'complete' });
    }

    const data = this.executeSync(
      { mockMetrics: { downloadMbps: finalDownload, uploadMbps: finalUpload, pingMs: finalPing, jitterMs: finalJitter } },
      options
    );

    const format = input.format ?? options.format ?? 'json';
    const blob = this.exportReportBlob(data, format);
    const filename = input.filename ?? (format === 'text' ? 'speed-test-report.txt' : 'speed-test-report.json');
    const mimeType = format === 'text' ? 'text/plain;charset=utf-8' : 'application/json';

    return { data: { ...data, blob }, filename, mimeType, resultSize: blob.size };
  }
}

export const speedTestEngine = new SpeedTestEngine();
