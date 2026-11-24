import { describe, it, expect } from 'vitest';
import { QrCodeGeneratorEngine } from '@/engine/engines/qr-code-generator-engine';

describe('QrCodeGeneratorEngine (TDD)', () => {
  const engine = new QrCodeGeneratorEngine();

  it('handles empty input gracefully', async () => {
    const res = (await engine.execute({ mode: 'url', url: '' })).data;
    expect(res.isEmpty).toBe(true);
    expect(res.payload).toBe('');
    expect(res.svgString).toBe('');
  });

  it('builds URL payload and generates valid SVG', async () => {
    const res = (await engine.execute({
      mode: 'url',
      url: 'https://everydaytools.app',
      fgColor: '#000000',
      bgColor: '#ffffff',
    })).data;

    expect(res.isEmpty).toBe(false);
    expect(res.payload).toBe('https://everydaytools.app');
    expect(res.svgString).toContain('<svg');
    expect(res.svgString).toContain('</svg>');
    expect(res.contrastRatio).toBeGreaterThan(15);
  });

  it('builds Wi-Fi payload correctly', async () => {
    const res = (await engine.execute({
      mode: 'wifi',
      wifiSsid: 'MyNetwork',
      wifiPass: 'Secret123',
      wifiEnc: 'WPA',
    })).data;

    expect(res.payload).toBe('WIFI:T:WPA;S:MyNetwork;P:Secret123;;');
    expect(res.isEmpty).toBe(false);
  });

  it('builds vCard payload correctly', async () => {
    const res = (await engine.execute({
      mode: 'vcard',
      vcardName: 'Jane Doe',
      vcardOrg: 'Everyday Corp',
      vcardEmail: 'jane@example.com',
      vcardPhone: '+123456789',
    })).data;

    expect(res.payload).toContain('BEGIN:VCARD');
    expect(res.payload).toContain('FN:Jane Doe');
    expect(res.payload).toContain('END:VCARD');
  });

  it('computes contrast assessment correctly', async () => {
    const resOptimal = (await engine.execute({
      payload: 'test',
      fgColor: '#000000',
      bgColor: '#ffffff',
    }, { isFr: true })).data;
    expect(resOptimal.contrastAssessment.label).toBe('Contraste optimal');

    const resLow = (await engine.execute({
      payload: 'test',
      fgColor: '#888888',
      bgColor: '#999999',
    }, { isFr: false })).data;
    expect(resLow.contrastAssessment.label).toBe('Low contrast');
  });

  it('generates SVG with custom dot styles and eye styles', async () => {
    const res = (await engine.execute({
      payload: 'https://test.com',
      dotStyle: 'dots',
      eyeStyle: 'circle',
    })).data;

    expect(res.svgString).toContain('<circle');
  });

  it('embeds logo in SVG when logoUrl is provided', async () => {
    const res = (await engine.execute({
      payload: 'https://test.com',
      logoUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
      logoScale: 20,
    })).data;

    expect(res.svgString).toContain('<image href="data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="');
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({
      mode: 'text',
      rawText: 'Hello Sync',
    });
    expect(res.isEmpty).toBe(false);
    expect(res.payload).toBe('Hello Sync');
    expect(res.svgString).toContain('<svg');
  });
});
