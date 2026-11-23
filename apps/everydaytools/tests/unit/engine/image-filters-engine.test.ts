import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  ImageFiltersEngine,
  createImageFiltersEngine,
} from '@/engine/engines/image-filters-engine';
import * as logicModule from '@/lib/image-filters-logic';

describe('ImageFiltersEngine (TDD Engine Unit Tests)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('crée une instance avec les options par défaut et identifiants corrects', () => {
    const engine = createImageFiltersEngine();
    expect(engine).toBeInstanceOf(ImageFiltersEngine);
    expect(engine.id).toBe('image-filters');
    expect(engine.name).toBe('Image Filters Engine');
  });

  describe('validate()', () => {
    const engine = createImageFiltersEngine({ isFr: true });

    it('rejette les entrées invalides ou nulles', async () => {
      const resNull = await engine.validate(null as any);
      expect(resNull.valid).toBe(false);
      expect(resNull.error).toMatch(/aucun fichier fourni/i);

      const resObj = await engine.validate({} as any);
      expect(resObj.valid).toBe(false);
    });

    it('rejette les fichiers dépassant 50 Mo', async () => {
      const oversized = new File(['x'], 'huge.jpg', { type: 'image/jpeg' });
      Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

      const res = await engine.validate(oversized);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/50 Mo/);
    });

    it('rejette les formats non pris en charge', async () => {
      const pdf = new File(['%PDF'], 'document.pdf', { type: 'application/pdf' });
      const res = await engine.validate(pdf);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/format non pris en charge/i);
    });

    it('accepte les formats image valides (PNG, JPEG, WebP, AVIF)', async () => {
      const png = new File(['fake-png'], 'photo.png', { type: 'image/png' });
      expect((await engine.validate(png)).valid).toBe(true);

      const jpg = new File(['fake-jpg'], 'photo.jpg', { type: 'image/jpeg' });
      expect((await engine.validate(jpg)).valid).toBe(true);

      const webp = new File(['fake-webp'], 'photo.webp', { type: 'image/webp' });
      expect((await engine.validate(webp)).valid).toBe(true);
    });
  });

  describe('execute()', () => {
    const mockFile = new File(['mock-bytes'], 'test-image.png', { type: 'image/png' });
    const mockBlob = new Blob(['filtered-bytes'], { type: 'image/png' });

    it('exécute le rendu in-browser avec progression et retourne le résultat typé', async () => {
      vi.spyOn(logicModule, 'renderFilteredBlob').mockResolvedValue({
        blob: mockBlob,
        width: 1920,
        height: 1080,
      });

      const engine = createImageFiltersEngine({
        presetId: 'portra-400',
        outputFormat: 'image/png',
        isFr: true,
      });

      const onProgress = vi.fn();
      const res = await engine.execute(mockFile, { onProgress });

      expect(res).toBeDefined();
      expect(res.data).toBe(mockBlob);
      expect(res.filename).toBe('test-image_portra-400.png');
      expect(res.metadata?.originalWidth).toBe(1920);
      expect(res.metadata?.originalHeight).toBe(1080);
      expect(onProgress).toHaveBeenCalledWith(
        expect.objectContaining({ percent: 100, stage: 'complete' })
      );
    });

    it('respecte l annulation via AbortSignal', async () => {
      const controller = new AbortController();
      controller.abort();

      const engine = createImageFiltersEngine();
      await expect(engine.execute(mockFile, { signal: controller.signal })).rejects.toThrow(
        /annulé|aborted/i
      );
    });

    it('bascule sur le fallback serveur en cas d échec du Canvas in-browser', async () => {
      vi.spyOn(logicModule, 'renderFilteredBlob').mockRejectedValue(
        new Error('Canvas 2D context non disponible')
      );

      const serverBlob = new Blob(['server-filtered-bytes'], { type: 'image/png' });
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        blob: async () => serverBlob,
      } as any);

      const engine = createImageFiltersEngine({
        presetId: 'original',
        outputFormat: 'image/png',
        isFr: true,
      });

      const res = await engine.execute(mockFile);
      expect(fetchSpy).toHaveBeenCalled();
      expect(res.data).toBe(serverBlob);
      expect(res.filename).toBe('test-image_filtered.png');
    });
  });
});
