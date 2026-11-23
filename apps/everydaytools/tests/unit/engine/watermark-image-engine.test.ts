import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createWatermarkImageEngine,
  type WatermarkImageEngineOptions,
} from '@/engine/engines/watermark-image-engine';
import { DEFAULT_WATERMARK_CONFIG } from '@/lib/watermark-logic';
import * as logicModule from '@/lib/watermark-logic';

describe('WatermarkImageEngine (TDD Verification)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('valide correctement les types MIME et la limite de taille (50 Mo)', async () => {
    const engine = createWatermarkImageEngine();

    const validFile = new File(['valid'], 'sample.png', { type: 'image/png' });
    const invalidMime = new File(['bad'], 'doc.pdf', { type: 'application/pdf' });
    const oversizedFile = new File(['huge'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(oversizedFile, 'size', { value: 55 * 1024 * 1024 });

    const resValid = await engine.validate(validFile);
    expect(resValid.valid).toBe(true);

    const resMime = await engine.validate(invalidMime);
    expect(resMime.valid).toBe(false);
    expect(resMime.error).toMatch(/format/i);

    const resSize = await engine.validate(oversizedFile);
    expect(resSize.valid).toBe(false);
    expect(resSize.error).toMatch(/taille|dépasse|size/i);
  });

  it('exécute le filigrane avec le chemin primaire canvas 2D', async () => {
    const mockBlob = new Blob(['canvas watermarked content'], { type: 'image/png' });
    vi.spyOn(logicModule, 'renderWatermarkedBlob').mockResolvedValue(mockBlob);

    const engine = createWatermarkImageEngine({
      config: { ...DEFAULT_WATERMARK_CONFIG, text: 'SAMPLE' },
      outputFormat: 'png',
    });

    const file = new File(['fake-png-data'], 'photo.png', { type: 'image/png' });
    const progressSpy = vi.fn();

    const result = await engine.execute(file, {
      onProgress: progressSpy,
    });

    expect(result.data).toBe(mockBlob);
    expect(result.filename).toBe('photo_watermarked.png');
    expect(result.metadata).toBeDefined();
    expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('gère l annulation via AbortSignal', async () => {
    const engine = createWatermarkImageEngine();
    const file = new File(['fake'], 'test.png', { type: 'image/png' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      engine.execute(file, {
        signal: controller.signal,
      })
    ).rejects.toThrow();
  });

  it('bascule sur le serveur /api/tools/watermark-image en cas d indisponibilité de canvas', async () => {
    vi.spyOn(logicModule, 'renderWatermarkedBlob').mockRejectedValue(
      new Error('Canvas 2D unavailable in headless environment')
    );

    const serverBlob = new Blob(['server-watermarked'], { type: 'image/png' });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(serverBlob),
    } as any);

    const engine = createWatermarkImageEngine({
      config: { ...DEFAULT_WATERMARK_CONFIG, text: 'SERVER_TEST' },
      outputFormat: 'png',
    });

    const file = new File(['fake-content'], 'pic.png', { type: 'image/png' });
    const res = await engine.execute(file);

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/api/tools/watermark-image'),
      expect.objectContaining({ method: 'POST' })
    );
    expect(res.data).toBe(serverBlob);
    expect(res.filename).toBe('pic_watermarked.png');
  });

  it('nettoie et assainit les erreurs serveur pour préserver l anonymat de l infrastructure', async () => {
    vi.spyOn(logicModule, 'renderWatermarkedBlob').mockRejectedValue(
      new Error('Canvas 2D unavailable')
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ error: true, message: 'libvips sharp error in /var/app/temp/pic.png' }),
    } as any);

    const engine = createWatermarkImageEngine({ isFr: true });
    const file = new File(['dummy'], 'pic.png', { type: 'image/png' });

    await expect(engine.execute(file)).rejects.toThrow(
      /erreur interne|filigrane/i
    );
  });
});
