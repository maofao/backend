import type { Env } from './env.schema';

export function isCookieSecure(env: Env): boolean {
  if (env.NODE_ENV === 'production') {
    return true;
  }
  return env.COOKIE_SECURE === 'true';
}
