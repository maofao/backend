import { Injectable } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { isCookieSecure } from '../../config/cookie-secure';
import { resolvedEnv } from '../../config/load-env';

@Injectable()
export class AuthCookieService {
  setAuthCookies(
    reply: FastifyReply,
    accessToken: string,
    refreshRaw: string,
  ): void {
    const secure = isCookieSecure(resolvedEnv);
    const sameSite = resolvedEnv.COOKIE_SAME_SITE;
    const path = '/';
    reply.setCookie(resolvedEnv.ACCESS_TOKEN_COOKIE_NAME, accessToken, {
      httpOnly: true,
      secure,
      sameSite,
      path,
      maxAge: resolvedEnv.ACCESS_TOKEN_TTL_SEC,
    });
    reply.setCookie(resolvedEnv.REFRESH_TOKEN_COOKIE_NAME, refreshRaw, {
      httpOnly: true,
      secure,
      sameSite,
      path,
      maxAge: resolvedEnv.REFRESH_TOKEN_TTL_SEC,
    });
  }

  clearAuthCookies(reply: FastifyReply): void {
    const secure = isCookieSecure(resolvedEnv);
    const sameSite = resolvedEnv.COOKIE_SAME_SITE;
    const path = '/';
    reply.clearCookie(resolvedEnv.ACCESS_TOKEN_COOKIE_NAME, {
      path,
      httpOnly: true,
      secure,
      sameSite,
    });
    reply.clearCookie(resolvedEnv.REFRESH_TOKEN_COOKIE_NAME, {
      path,
      httpOnly: true,
      secure,
      sameSite,
    });
  }

  getRefreshRawFromRequest(
    cookies: Record<string, string | undefined>,
  ): string | undefined {
    const name = resolvedEnv.REFRESH_TOKEN_COOKIE_NAME;
    const v = cookies[name];
    return v !== undefined && v.length > 0 ? v : undefined;
  }
}
