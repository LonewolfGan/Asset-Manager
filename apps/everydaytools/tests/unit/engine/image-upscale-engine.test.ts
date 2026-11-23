import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  ImageUpscaleEngine,
  createImageUpscaleEngine,
} from '@/engine/engines/image-upscale-engine';
import * as logicModule from '@/lib/image-upscale-logic';

describe('ImageUpscaleEngine (TDD Engine Unit Tests)', () => {
  const origImage = globalThis.Image;

  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn();
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-image-url');
    globalThis.URL.revokeObjectURL = vi.fn();

    class MockImage {
      width = 800;
      height = 600;
      naturalWidth = 800;
      naturalHeight = 600;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        setTimeout(() => this.onload?.(), 0);
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.Image = origImage;
  });

  it('crée une instance avec les options par défaut et identifiants corrects', () => {
    const engine = createImageUpscaleEngine();
    expect(engine).toBeInstanceOf(ImageUpscaleEngine);
    expect(engine.id).toBe('image-upscale');
    expect(engine.name).toBe('Image Upscale Engine');
  });

  describe('validate()', () => {
    const engine = createImageUpscaleEngine({ isFr: true });

    it('rejette les entrées nulles ou invalides', async () => {
      const resNull = await engine.validate(null as any);
      expect(resNull.valid).toBe(false);
      expect(resNull.error).toMatch(/aucun fichier fourni/i);

      const resObj = await engine.validate({} as any);
      expect(resObj.valid).toBe(false);
    });

    it('rejette les fichiers de plus de 50 Mo', async () => {
      const oversized = new File(['x'], 'huge.jpg', { type: 'image/jpeg' });
      Object.defineProperty(oversized, 'size', { value: 60 * 1024 * 1024 });

      const res = await engine.validate(oversized);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/50 Mo/);
    });

    it('rejette les fichiers non image', async () => {
      const doc = new File(['raw'], 'archive.zip', { type: 'application/zip' });
      const res = await engine.validate(doc);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/format non pris en charge/i);
    });

    it('accepte les formats image valides', async () => {
      const png = new File(['fake-png'], 'banner.png', { type: 'image/png' });
      expect((await engine.validate(png)).valid).toBe(true);

      const jpg = new File(['fake-jpg'], 'banner.jpg', { type: 'image/jpeg' });
      expect((await engine.validate(jpg)).valid).toBe(true);
    });
  });

  describe('execute()', () => {
    const mockFile = new File(['mock-image-bytes'], 'artwork.png', { type: 'image/png' });
    const mockBlob = new Blob(['upscaled-2x-bytes'], { type: 'image/png' });

    it('exécute l agrandissement via le serveur primaire et retourne le ToolResult complet', async () => {
      (globalThis.fetch as any).mockResolvedValueOnce({
        ok: true,
        blob: async () => mockBlob,
      });

      const engine = createImageUpscaleEngine({
        scale: 2,
        sharpen: true,
        isFr: true,
      });

      const onProgress = vi.fn();
      const res = await engine.execute(mockFile, { onProgress });

      expect(res).toBeDefined();
      expect(res.data).toBe(mockBlob);
      expect(res.filename).toBe('artwork_2x.png');
      expect(res.metadata?.scale).toBe(2);
      expect(res.metadata?.sharpen).toBe(true);
      expect(onProgress).toHaveBeenCalledWith(
        expect.objectContaining({ percent: 100, stage: 'complete' })
      );
    });

    it('bascule sur le fallback in-browser Canvas 2D si le serveur répond avec une erreur 500', async () => {
      (globalThis.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      const fallbackBlob = new Blob(['fallback-canvas-bytes'], { type: 'image/png' });
      vi.spyOn(logicModule, 'upscaleCanvasClientSide').mockResolvedValueOnce(fallbackBlob);

      const engine = createImageUpscaleEngine({
        scale: 4,
        sharpen: false,
        isFr: true,
      });

      const onProgress = vi.fn();
      const res = await engine.execute(mockFile, { onProgress });

      expect(res).toBeDefined();
      expect(res.data).toBe(fallbackBlob);
      expect(res.filename).toBe('artwork_4x.png');
      expect(res.metadata?.scale).toBe(4);
      expect(res.metadata?.sharpen).toBe(false);
      expect(logicModule.upscaleCanvasClientSide).toHaveBeenCalled();
      expect(onProgress).toHaveBeenCalledWith(
        expect.objectContaining({ percent: 100, stage: 'complete' })
      );
    });

    it('bascule sur le fallback client si fetch lève une erreur réseau', async () => {
      (globalThis.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      const fallbackBlob = new Blob(['network-fallback-bytes'], { type: 'image/png' });
      vi.spyOn(logicModule, 'upscaleCanvasClientSide').mockResolvedValueOnce(fallbackBlob);

      const engine = createImageUpscaleEngine({ scale: 2 });
      const res = await engine.execute(mockFile);

      expect(res.data).toBe(fallbackBlob);
      expect(logicModule.upscaleCanvasClientSide).toHaveBeenCalled();
    });

    it('respecte l annulation via AbortSignal', async () => {
      const controller = new AbortController();
      controller.abort();

      const engine = createImageUpscaleEngine();
      await expect(engine.execute(mockFile, { signal: controller.signal })).rejects.toThrow(
        /aborted/i
      );
    });

    it('assainit les erreurs internes sans fuite Sharp/libvips/chemins', async () => {
      (globalThis.fetch as any).mockRejectedValueOnce(
        new Error('sharp: vips_image_write_to_buffer failed in /tmp/sharp/src.cpp')
      );
      vi.spyOn(logicModule, 'upscaleCanvasClientSide').mockRejectedValueOnce(
        new Error('Canvas 2D failed to allocate buffer in /var/log/canvas.cc')
      );

      const engine = createImageUpscaleEngine({ isFr: true });
      await expect(engine.execute(mockFile)).rejects.toThrow(
        /impossible d'agrandir/i
      );
    });
  });
});
