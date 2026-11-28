import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  FaviconGeneratorEngine,
  createFaviconGeneratorEngine,
} from '@/engine/engines/favicon-generator-engine';
import * as logicModule from '@/lib/favicon-logic';

describe('FaviconGeneratorEngine (TDD Engine Unit Tests)', () => {
  const origImage = globalThis.Image;

  beforeEach(() => {
    vi.clearAllMocks();
    globalThis.fetch = vi.fn();
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-image-url');
    globalThis.URL.revokeObjectURL = vi.fn();

    class MockImage {
      width = 256;
      height = 256;
      naturalWidth = 256;
      naturalHeight = 256;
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
    const engine = createFaviconGeneratorEngine();
    expect(engine).toBeInstanceOf(FaviconGeneratorEngine);
    expect(engine.id).toBe('favicon-generator');
    expect(engine.name).toBe('Favicon Generator Engine');
  });

  describe('validate()', () => {
    const engine = createFaviconGeneratorEngine({ isFr: true });

    it('rejette les entrées nulles ou invalides', async () => {
      const resNull = await engine.validate(null as any);
      expect(resNull.valid).toBe(false);
      expect(resNull.error).toMatch(/aucun fichier fourni/i);

      const invalidMime = new File(['bad'], 'doc.pdf', { type: 'application/pdf' });
      const resMime = await engine.validate(invalidMime);
      expect(resMime.valid).toBe(false);
    });

    it('valide un fichier image supporté', async () => {
      const validFile = new File(['png'], 'icon.png', { type: 'image/png' });
      const res = await engine.validate(validFile);
      expect(res.valid).toBe(true);
    });
  });

  describe('execute() Dual-Layer Behavior', () => {
    const engine = createFaviconGeneratorEngine({ isFr: true });
    const dummyFile = new File(['dummy'], 'logo.png', { type: 'image/png' });

    it('appelle l’API serveur primaire et retourne le blob ZIP en cas de succès', async () => {
      const serverZipBlob = new Blob(['zip-content'], { type: 'application/zip' });
      (globalThis.fetch as any).mockResolvedValueOnce({
        ok: true,
        blob: async () => serverZipBlob,
      });

      const progressSpy = vi.fn();
      const result = await engine.execute(dummyFile, {
        padding: 15,
        bgColor: '#FF6B35',
        shape: 'squircle',
        onProgress: progressSpy,
      });

      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      const [url, init] = (globalThis.fetch as any).mock.calls[0];
      expect(url).toContain('/api/tools/favicon-generate');
      expect(init.method).toBe('POST');
      expect(init.body).toBeInstanceOf(FormData);
      expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
      expect(result.data).toBe(serverZipBlob);
      expect(result.filename).toBe('logo_favicons.zip');
    });

    it('bascule sur le fallback in-browser si l’API serveur échoue', async () => {
      (globalThis.fetch as any).mockRejectedValueOnce(new Error('Network error 500'));

      const fallbackZipBlob = new Blob(['client-zip'], { type: 'application/zip' });
      const clientSpy = vi
        .spyOn(logicModule, 'buildClientFaviconZip')
        .mockResolvedValueOnce(fallbackZipBlob);

      const progressSpy = vi.fn();
      const result = await engine.execute(dummyFile, {
        padding: 10,
        bgColor: 'transparent',
        shape: 'rounded',
        onProgress: progressSpy,
      });

      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      expect(clientSpy).toHaveBeenCalledTimes(1);
      expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
      expect(result.data).toBe(fallbackZipBlob);
    });

    it('respecte l’annulation via AbortSignal', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        engine.execute(dummyFile, { signal: controller.signal })
      ).rejects.toThrow();
    });
  });
});
