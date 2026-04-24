import { createHash, createHmac, randomBytes } from 'node:crypto';
import { resolvedEnv } from '../../config/load-env';

export function hashRefreshToken(raw: string): string {
  const keyed = createHmac('sha256', resolvedEnv.JWT_REFRESH_SECRET)
    .update(raw, 'utf8')
    .digest();
  return createHash('sha256').update(keyed).digest('hex');
}

export function newRefreshTokenRaw(): string {
  return randomBytes(32).toString('base64url');
}
