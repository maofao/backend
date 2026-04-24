import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import type { FastifyReply } from 'fastify';
import type { Env } from '../../config/env.schema';
import { resolvedEnv } from '../../config/load-env';
import { I18nService } from '../../common/i18n/i18n.service';
import type { SupportedLocale } from '../../common/i18n/locales';
import { RbacService } from '../rbac/rbac.service';
import { UsersService } from '../users/users.service';
import { AuthCookieService } from './auth-cookie.service';
import { hashRefreshToken, newRefreshTokenRaw } from './auth.crypto';
import { RefreshTokensRepository } from './refresh-tokens.repository';
import type { LoginBodyDto, RegisterBodyDto } from './dto/auth.dto';

function isPostgresUniqueViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: string }).code === '23505'
  );
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly rbacService: RbacService,
    private readonly refreshTokensRepository: RefreshTokensRepository,
    private readonly jwtService: JwtService,
    private readonly authCookieService: AuthCookieService,
    private readonly i18n: I18nService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async register(
    body: RegisterBodyDto,
    locale: SupportedLocale,
    reply: FastifyReply,
  ): Promise<void> {
    const existing = await this.usersService.findUserByEmail(body.email);
    if (existing) {
      throw new ConflictException(this.i18n.t('errors.emailTaken', locale));
    }
    const passwordHash = await argon2.hash(body.password);
    let userId: string;
    try {
      const created = await this.usersService.registerWithHashedPassword(
        body.email,
        body.displayName,
        passwordHash,
      );
      userId = created.userId;
    } catch (err) {
      if (isPostgresUniqueViolation(err)) {
        throw new ConflictException(this.i18n.t('errors.emailTaken', locale));
      }
      throw err;
    }
    await this.rbacService.assignRoleByCode(userId, 'user');
    await this.issueSession(userId, reply);
  }

  async login(
    body: LoginBodyDto,
    locale: SupportedLocale,
    reply: FastifyReply,
  ): Promise<void> {
    const user = await this.usersService.findUserByEmail(body.email);
    const ok =
      user?.passwordHash !== undefined &&
      user.passwordHash !== null &&
      user.passwordHash.length > 0 &&
      (await argon2
        .verify(user.passwordHash, body.password)
        .catch(() => false));
    if (!ok) {
      await argon2.hash('invalid-credentials-placeholder');
      throw new UnauthorizedException(
        this.i18n.t('errors.invalidCredentials', locale),
      );
    }
    await this.issueSession(user.id, reply);
  }

  async refresh(
    cookies: Record<string, string | undefined>,
    locale: SupportedLocale,
    reply: FastifyReply,
  ): Promise<void> {
    const raw = this.authCookieService.getRefreshRawFromRequest(cookies);
    if (raw === undefined) {
      throw new UnauthorizedException(
        this.i18n.t('errors.sessionExpired', locale),
      );
    }
    const tokenHash = hashRefreshToken(raw);
    const row =
      await this.refreshTokensRepository.findActiveByTokenHash(tokenHash);
    if (row === undefined) {
      this.authCookieService.clearAuthCookies(reply);
      throw new UnauthorizedException(
        this.i18n.t('errors.sessionExpired', locale),
      );
    }
    const expiresAt = new Date(
      Date.now() + resolvedEnv.REFRESH_TOKEN_TTL_SEC * 1000,
    );
    const newRaw = newRefreshTokenRaw();
    const newHash = hashRefreshToken(newRaw);
    const { id: newId } = await this.refreshTokensRepository.insertToken({
      userId: row.userId,
      tokenHash: newHash,
      expiresAt,
    });
    await this.refreshTokensRepository.markRevoked(row.id, newId);
    const accessToken = await this.signAccessToken(row.userId);
    this.authCookieService.setAuthCookies(reply, accessToken, newRaw);
  }

  async logout(
    cookies: Record<string, string | undefined>,
    reply: FastifyReply,
  ): Promise<void> {
    const raw = this.authCookieService.getRefreshRawFromRequest(cookies);
    if (raw !== undefined) {
      const tokenHash = hashRefreshToken(raw);
      const row =
        await this.refreshTokensRepository.findActiveByTokenHash(tokenHash);
      if (row !== undefined) {
        await this.refreshTokensRepository.markRevoked(row.id, null);
      }
    }
    this.authCookieService.clearAuthCookies(reply);
  }

  async me(userId: string, locale: SupportedLocale) {
    const user = await this.usersService.findUserById(userId);
    if (!user || !user.person) {
      throw new UnauthorizedException(
        this.i18n.t('errors.unauthorized', locale),
      );
    }
    const permissions =
      await this.rbacService.getPermissionCodesForUser(userId);
    return {
      id: user.id,
      email: user.email,
      displayName: user.person.displayName,
      permissions,
    };
  }

  private async issueSession(
    userId: string,
    reply: FastifyReply,
  ): Promise<void> {
    const rawRefresh = newRefreshTokenRaw();
    const tokenHash = hashRefreshToken(rawRefresh);
    const expiresAt = new Date(
      Date.now() + resolvedEnv.REFRESH_TOKEN_TTL_SEC * 1000,
    );
    await this.refreshTokensRepository.insertToken({
      userId,
      tokenHash,
      expiresAt,
    });
    const accessToken = await this.signAccessToken(userId);
    this.authCookieService.setAuthCookies(reply, accessToken, rawRefresh);
  }

  private signAccessToken(userId: string): Promise<string> {
    const ttl = this.config.get('ACCESS_TOKEN_TTL_SEC', { infer: true });
    return this.jwtService.signAsync(
      { sub: userId, typ: 'access' },
      { expiresIn: ttl },
    );
  }
}
