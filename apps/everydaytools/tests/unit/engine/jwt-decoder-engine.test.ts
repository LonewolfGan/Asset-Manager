import { describe, it, expect } from 'vitest';
import {
  JwtDecoderEngine,
  validateJwtDecoderInput,
  cleanErrorMessage,
} from '@/engine/engines/jwt-decoder-engine';
import { SAMPLE_JWTS } from '@/lib/jwt-samples';

describe('JwtDecoderEngine (TDD Phase)', () => {
  const engine = new JwtDecoderEngine();

  it('should instantiate JwtDecoderEngine with correct metadata', () => {
    expect(engine.id).toBe('jwt-decoder');
    expect(engine.name).toBe('JSON Web Token Decoder & Verifier Engine');
    expect(typeof engine.execute).toBe('function');
  });

  it('should validate input correctly', () => {
    expect(validateJwtDecoderInput({ token: '' }, false).isValid).toBe(false);
    expect(validateJwtDecoderInput({ token: 'invalid-token-no-dots' }, false).isValid).toBe(false);
    expect(validateJwtDecoderInput({ token: SAMPLE_JWTS.activeAdmin }, false).isValid).toBe(true);
  });

  it('should sanitize error messages in English and French', () => {
    expect(cleanErrorMessage(new Error('Test error'), false)).toBe('Test error');
    expect(cleanErrorMessage(null, true)).toBe('Une erreur inattendue est survenue');
    expect(cleanErrorMessage(null, false)).toBe('An unexpected error occurred');
  });

  it('should return idle verification when token is empty', async () => {
    const res = await engine.execute({ token: '' });
    expect(res.data.decoded.valid).toBe(false);
    expect(res.data.verification.status).toBe('idle');
  });

  it('should decode a standard active admin sample token', async () => {
    const res = await engine.execute({ token: SAMPLE_JWTS.activeAdmin }, { isFr: false });
    expect(res.data.decoded.valid).toBe(true);
    expect(res.data.decoded.algorithm).toBe('HS256');
    expect(res.data.decoded.header?.alg).toBe('HS256');
    expect(res.data.decoded.payload?.sub).toBe('usr_1001');
    expect(res.data.verification.status).toBe('idle');
    expect(res.data.verification.message).toContain('secret key');
  });

  it('should verify and reject HS256 token against matching / non-matching secret', async () => {
    // Generate valid signed token for testing
    const headerB64 = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).replace(/=/g, '');
    const payloadB64 = btoa(JSON.stringify({ sub: 'test-user', iat: 1600000000 })).replace(/=/g, '');
    const data = `${headerB64}.${payloadB64}`;

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode('my-super-secret'),
      { name: 'HMAC', hash: { name: 'SHA-256' } },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
    const sigHex = Array.from(new Uint8Array(sig), (b) => String.fromCharCode(b)).join('');
    const sigB64 = btoa(sigHex).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    const validToken = `${data}.${sigB64}`;

    const validRes = await engine.execute({
      token: validToken,
      secret: 'my-super-secret',
    });
    expect(validRes.data.verification.status).toBe('valid');

    const invalidRes = await engine.execute({
      token: validToken,
      secret: 'wrong-secret',
    });
    expect(invalidRes.data.verification.status).toBe('invalid');
  });

  it('should flag unsupported algorithm like "none"', async () => {
    const res = await engine.execute({
      token: SAMPLE_JWTS.insecureNone.token,
      secret: 'some-secret',
    });
    expect(res.data.verification.status).toBe('unsupported');
    expect(res.data.verification.message).toContain('none');
  });

  it('should throw AbortError when AbortSignal is triggered', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      engine.execute(
        { token: SAMPLE_JWTS.activeAdmin },
        { signal: controller.signal }
      )
    ).rejects.toThrow();
  });
});
