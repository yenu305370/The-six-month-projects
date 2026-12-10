import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  JWT_CONFIGURATION,
  type AuthenticatedUser,
  type JwtConfiguration,
  type JwtTokenClaims,
  type UserRole,
} from '../src/auth/auth.types.js';

const USER_ROLES: readonly UserRole[] = [
  'customer',
  'restaurant',
  'courier',
  'staff',
];

@Injectable()
export class WsAuthService {
  constructor(
    private readonly jwt: JwtService,
    @Inject(JWT_CONFIGURATION)
    private readonly configuration: JwtConfiguration,
  ) {}

  async authenticate(token: unknown): Promise<AuthenticatedUser> {
    if (typeof token !== 'string' || token.length === 0) {
      throw new UnauthorizedException('A valid access token is required.');
    }

    let claims: JwtTokenClaims;
    try {
      claims = await this.jwt.verifyAsync<JwtTokenClaims>(token, {
        secret: this.configuration.accessSecret,
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('A valid access token is required.');
    }

    if (
      claims.tokenUse !== 'access' ||
      typeof claims.sub !== 'string' ||
      claims.sub.length === 0 ||
      typeof claims.email !== 'string' ||
      !Array.isArray(claims.roles) ||
      !claims.roles.every((role) => USER_ROLES.includes(role)) ||
      (claims.restaurantId !== undefined &&
        (!Number.isSafeInteger(claims.restaurantId) ||
          claims.restaurantId < 1)) ||
      (claims.roles.includes('restaurant') &&
        claims.restaurantId === undefined)
    ) {
      throw new UnauthorizedException('A valid access token is required.');
    }

    return {
      id: claims.sub,
      email: claims.email,
      roles: claims.roles,
      ...(claims.restaurantId === undefined
        ? {}
        : { restaurantId: claims.restaurantId }),
    };
  }
}
