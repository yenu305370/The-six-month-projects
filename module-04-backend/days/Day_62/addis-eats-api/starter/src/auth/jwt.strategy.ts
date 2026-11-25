import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {
  JWT_CONFIGURATION,
  type AuthenticatedUser,
  type JwtConfiguration,
  type JwtTokenClaims,
} from './auth.types.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject(JWT_CONFIGURATION) configuration: JwtConfiguration) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configuration.accessSecret,
      algorithms: ['HS256'],
    });
  }

  validate(payload: JwtTokenClaims): AuthenticatedUser {
    if (
      payload.tokenUse !== 'access' ||
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      !Array.isArray(payload.roles) ||
      !payload.roles.every(
        (role) =>
          role === 'customer' ||
          role === 'restaurant' ||
          role === 'courier' ||
          role === 'staff',
      ) ||
      (payload.restaurantId !== undefined &&
        (!Number.isSafeInteger(payload.restaurantId) ||
          payload.restaurantId < 1)) ||
      (payload.roles.includes('restaurant') &&
        payload.restaurantId === undefined)
    ) {
      throw new UnauthorizedException('Invalid access token');
    }

    return {
      id: payload.sub,
      email: payload.email,
      roles: payload.roles,
      ...(payload.restaurantId === undefined
        ? {}
        : { restaurantId: payload.restaurantId }),
    };
  }
}
