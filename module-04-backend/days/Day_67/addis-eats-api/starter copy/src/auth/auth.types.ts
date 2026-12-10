import type { Request } from 'express';

export type UserRole = 'customer' | 'restaurant' | 'courier' | 'staff';

export type AuthenticatedUser = {
  id: string;
  email: string;
  roles: UserRole[];
  restaurantId?: number;
};

export type AuthenticatedRequest = Request & {
  user: AuthenticatedUser;
};

export type JwtConfiguration = {
  accessSecret: string;
  refreshSecret: string;
  accessTtlSeconds: number;
};

export type JwtTokenClaims = {
  sub: string;
  tokenUse: 'access' | 'refresh';
  email?: string;
  roles?: UserRole[];
  restaurantId?: number;
  jti?: string;
};

export const JWT_CONFIGURATION = Symbol('JWT_CONFIGURATION');

export function readJwtConfiguration(): JwtConfiguration {
  const accessSecret = process.env.JWT_ACCESS_SECRET?.trim();
  const refreshSecret = process.env.JWT_REFRESH_SECRET?.trim();

  if (!accessSecret || accessSecret.length < 32) {
    throw new Error('JWT_ACCESS_SECRET must contain at least 32 characters.');
  }
  if (!refreshSecret || refreshSecret.length < 32) {
    throw new Error('JWT_REFRESH_SECRET must contain at least 32 characters.');
  }
  if (accessSecret === refreshSecret) {
    throw new Error('JWT access and refresh secrets must be different.');
  }

  const accessTtlSeconds = Number(process.env.JWT_ACCESS_TTL_SECONDS ?? '900');
  if (
    !Number.isSafeInteger(accessTtlSeconds) ||
    accessTtlSeconds < 1 ||
    accessTtlSeconds > 3600
  ) {
    throw new Error('JWT_ACCESS_TTL_SECONDS must be between 1 and 3600.');
  }

  return { accessSecret, refreshSecret, accessTtlSeconds };
}
