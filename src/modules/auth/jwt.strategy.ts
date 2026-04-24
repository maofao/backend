import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { FastifyRequest } from 'fastify';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Env } from '../../config/env.schema';

type AccessJwtPayload = {
  sub: string;
  typ?: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService<Env, true>) {
    const cookieName = config.get('ACCESS_TOKEN_COOKIE_NAME', {
      infer: true,
    });
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: FastifyRequest) => {
          const raw = req.cookies[cookieName];
          return raw !== undefined && raw.length > 0 ? raw : null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_ACCESS_SECRET', { infer: true }),
    });
  }

  validate(payload: AccessJwtPayload): { userId: string } {
    if (payload.typ !== 'access' || typeof payload.sub !== 'string') {
      throw new UnauthorizedException();
    }
    return { userId: payload.sub };
  }
}
