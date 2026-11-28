import { describe, it, expect } from 'vitest';
import {
  SpeedTestEngine,
  speedTestEngine,
} from '@/engine/engines/speed-test-engine';

describe('SpeedTestEngine (TDD RED/GREEN Phase)', () => {
  it('exposes contract properties correctly', () => {
    expect(speedTestEngine.id).toBe('speed-test');
    expect(speedTestEngine.name).toBeTruthy();
    expect(speedTestEngine.description).toBeTruthy();
  });

  it('evaluates provided network metrics in executeSync', () => {
    const res = speedTestEngine.executeSync(
      {
        mockMetrics: {
          downloadMbps: 120,
          uploadMbps: 50,
          pingMs: 15,
          jitterMs: 3,
        },
      },
      { isFr: true }
    );

    expect(res.downloadMbps).toBe(120);
    expect(res.uploadMbps).toBe(50);
    expect(res.pingMs).toBe(15);
    expect(res.jitterMs).toBe(3);
    expect(res.assessment.grade).toBe('A+');
    expect(res.assessment.suitability.gaming.supported).toBe(true);
    expect(res.reportSummary).toContain('120.0 Mbps');
  });

  it('handles default or zero metrics in executeSync gracefully', () => {
    const res = speedTestEngine.executeSync({}, { isFr: false });
    expect(res.downloadMbps).toBe(0);
    expect(res.uploadMbps).toBe(0);
    expect(res.pingMs).toBe(0);
    expect(res.assessment.grade).toBe('D');
    expect(res.reportSummary).toContain('0.0 Mbps');
  });

  it('aborts when signal is aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    expect(() =>
      speedTestEngine.executeSync({}, { signal: controller.signal })
    ).toThrow('aborted');

    await expect(
      speedTestEngine.execute({}, { signal: controller.signal })
    ).rejects.toThrow('aborted');
  });

  it('asynchronously executes with mock metrics and returns ToolResult with JSON blob', async () => {
    const result = await speedTestEngine.execute({
      mockMetrics: {
        downloadMbps: 85,
        uploadMbps: 35,
        pingMs: 22,
        jitterMs: 4,
      },
      format: 'json',
    });

    expect(result.data.downloadMbps).toBe(85);
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('application/json');
    expect(result.filename).toBe('speed-test-report.json');
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('asynchronously executes with mock metrics and returns ToolResult with text report blob', async () => {
    const result = await speedTestEngine.execute(
      {
        mockMetrics: {
          downloadMbps: 50,
          uploadMbps: 20,
          pingMs: 30,
          jitterMs: 5,
        },
        format: 'text',
      },
      { isFr: true }
    );

    expect(result.data.reportSummary).toContain('Téléchargement');
    expect(result.data.blob).toBeInstanceOf(Blob);
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
    expect(result.filename).toBe('speed-test-report.txt');
    expect(result.resultSize).toBeGreaterThan(0);
  });

  it('exports report blobs correctly via exportReportBlob helper', async () => {
    const data = speedTestEngine.executeSync({
      mockMetrics: { downloadMbps: 100, uploadMbps: 40, pingMs: 18, jitterMs: 2 },
    });

    const jsonBlob = speedTestEngine.exportReportBlob(data, 'json');
    expect(jsonBlob.type).toContain('application/json');
    const jsonParsed = JSON.parse(await jsonBlob.text());
    expect(jsonParsed.downloadMbps).toBe(100);

    const txtBlob = speedTestEngine.exportReportBlob(data, 'text');
    expect(txtBlob.type).toContain('text/plain');
    expect(await txtBlob.text()).toContain('100.0 Mbps');
  });
});
