import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  type DecodedJwt,
  decodeJwt,
  verifyJwtHmac,
  cleanJwtToken,
} from '@/lib/jwt-logic';

export interface VerificationState {
  status: 'idle' | 'valid' | 'invalid' | 'unsupported';
  message?: string;
}

export interface JwtDecoderEngineInput {
  token?: string;
  secret?: string;
  isBase64Secret?: boolean;
}

export interface JwtDecoderExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface JwtDecoderResultData {
  decoded: DecodedJwt;
  verification: VerificationState;
}

export function cleanErrorMessage(error: unknown, isFr: boolean = false): string {
  if (!error) return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
}

export function validateJwtDecoderInput(
  input: JwtDecoderEngineInput,
  isFr: boolean = false
): { isValid: boolean; error?: string } {
  if (!input) {
    return { isValid: false, error: isFr ? 'Entrée invalide' : 'Invalid input' };
  }
  const clean = cleanJwtToken(input.token || '');
  if (!clean) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez saisir ou coller un jeton JWT'
        : 'Please enter or paste a JWT token',
    };
  }
  const parts = clean.split('.');
  if (parts.length < 2) {
    return {
      isValid: false,
      error: isFr
        ? 'Structure JWT invalide : doit comporter au moins 2 segments (Header.Payload)'
        : 'Invalid JWT structure: must contain at least 2 dot-separated segments (Header.Payload)',
    };
  }
  return { isValid: true };
}

export class JwtDecoderEngine
  implements
    ToolEngineContract<
      JwtDecoderEngineInput,
      JwtDecoderExecuteOptions,
      JwtDecoderResultData
    >
{
  readonly id = 'jwt-decoder';
  readonly name = 'JSON Web Token Decoder & Verifier Engine';
  readonly description =
    'RFC 7519 Base64URL decoder and SubtleCrypto HMAC signature verifier';

  async execute(
    input: JwtDecoderEngineInput = {},
    options: JwtDecoderExecuteOptions = {}
  ): Promise<ToolResult<JwtDecoderResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      options.onProgress?.({ percent: 10, stage: 'init' });
      const token = input.token || '';
      const clean = cleanJwtToken(token);

      if (!clean) {
        options.onProgress?.({ percent: 100, stage: 'complete' });
        return {
          data: {
            decoded: decodeJwt('', isFr),
            verification: { status: 'idle' },
          },
          filename: 'jwt-decoded.json',
          mimeType: 'application/json',
        };
      }

      const decoded = decodeJwt(clean, isFr);
      options.onProgress?.({ percent: 40, stage: 'decoding' });

      let verification: VerificationState = { status: 'idle' };

      if (decoded.valid && clean) {
        const alg = decoded.algorithm;

        if (!alg) {
          verification = { status: 'idle' };
        } else if (!['HS256', 'HS384', 'HS512'].includes(alg)) {
          verification = {
            status: 'unsupported',
            message: `${alg} (${
              isFr ? 'Clé publique asymétrique requise' : 'Asymmetric public key required'
            })`,
          };
        } else if (!input.secret?.trim()) {
          verification = {
            status: 'idle',
            message: isFr ? 'Entrez une clé secrète' : 'Enter a secret key',
          };
        } else {
          if (options.signal?.aborted) {
            throw new DOMException('Operation was aborted', 'AbortError');
          }
          options.onProgress?.({ percent: 70, stage: 'verifying' });
          const hmacRes = await verifyJwtHmac(
            clean,
            input.secret,
            Boolean(input.isBase64Secret),
            isFr
          );
          if (hmacRes.verified) {
            verification = {
              status: 'valid',
              message: isFr ? 'Signature authentique' : 'Valid signature',
            };
          } else {
            verification = {
              status: 'invalid',
              message:
                hmacRes.error ||
                (isFr ? 'Signature non concordante' : 'Invalid signature'),
            };
          }
        }
      }

      options.onProgress?.({ percent: 100, stage: 'complete' });
      return {
        data: {
          decoded,
          verification,
        },
        filename: 'jwt-decoded.json',
        mimeType: 'application/json',
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const jwtDecoderEngine = new JwtDecoderEngine();
