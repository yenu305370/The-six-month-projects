import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomBytes, randomUUID } from 'node:crypto';
import {
  JWT_CONFIGURATION,
  type JwtConfiguration,
  type JwtTokenClaims,
} from './auth.types.js';
import { LoginDto, RefreshDto, RegisterDto } from './auth.dto.js';
import {
  USER_REPOSITORY,
  type NewUser,
  type User,
  type UserRepository,
} from '../users/user.repository.js';

type PublicUser = Pick<User, 'id' | 'email' | 'roles' | 'restaurantId'>;

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
};

@Injectable()
export class AuthService implements OnModuleInit {
  private dummyPasswordHash = '';

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
    @Inject(JWT_CONFIGURATION)
    private readonly configuration: JwtConfiguration,
  ) {}

  async onModuleInit(): Promise<void> {
    this.dummyPasswordHash = await argon2.hash(
      randomBytes(32).toString('base64url'),
      { type: argon2.argon2id },
    );
  }

  async register(dto: RegisterDto): Promise<PublicUser> {
    const newUser: NewUser = {
      email: this.normalizeEmail(dto.email),
      passwordHash: await argon2.hash(dto.password, {
        type: argon2.argon2id,
      }),
      roles: ['customer'],
      refreshTokenHash: null,
    };
    const user = await this.users.create(newUser);
    if (!user) {
      throw new ConflictException('An account with this email already exists.');
    }

    return this.toPublicUser(user);
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = await this.users.findByEmail(this.normalizeEmail(dto.email));
    const passwordMatches = await argon2.verify(
      user?.passwordHash ?? this.dummyPasswordHash,
      dto.password,
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.issueTokenPair(user);
  }

  async refresh(dto: RefreshDto): Promise<TokenPair> {
    let claims: JwtTokenClaims;
    try {
      claims = await this.jwt.verifyAsync<JwtTokenClaims>(dto.refreshToken, {
        secret: this.configuration.refreshSecret,
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    if (claims.tokenUse !== 'refresh' || typeof claims.sub !== 'string') {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const user = await this.users.findById(claims.sub);
    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const tokenMatches = await argon2.verify(
      user.refreshTokenHash,
      dto.refreshToken,
    );
    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    return this.issueTokenPair(user, user.refreshTokenHash);
  }

  async logout(userId: string): Promise<void> {
    await this.users.clearRefreshTokenHash(userId);
  }

  private async issueTokenPair(
    user: User,
    previousRefreshTokenHash?: string,
  ): Promise<TokenPair> {
    const accessClaims: JwtTokenClaims = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      ...(user.restaurantId === undefined
        ? {}
        : { restaurantId: user.restaurantId }),
      tokenUse: 'access',
      jti: randomUUID(),
    };
    const refreshClaims: JwtTokenClaims = {
      sub: user.id,
      tokenUse: 'refresh',
      jti: randomUUID(),
    };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessClaims, {
        secret: this.configuration.accessSecret,
        algorithm: 'HS256',
        expiresIn: this.configuration.accessTtlSeconds,
      }),
      this.jwt.signAsync(refreshClaims, {
        secret: this.configuration.refreshSecret,
        algorithm: 'HS256',
        expiresIn: 7 * 24 * 60 * 60,
      }),
    ]);
    const nextRefreshTokenHash = await argon2.hash(refreshToken, {
      type: argon2.argon2id,
    });
    const saved =
      previousRefreshTokenHash === undefined
        ? await this.users.setRefreshTokenHash(user.id, nextRefreshTokenHash)
        : await this.users.rotateRefreshTokenHash(
            user.id,
            previousRefreshTokenHash,
            nextRefreshTokenHash,
          );
    if (!saved) {
      if (previousRefreshTokenHash !== undefined) {
        throw new UnauthorizedException('Invalid or expired refresh token.');
      }
      throw new InternalServerErrorException('Unable to create the session.');
    }

    return {
      accessToken,
      refreshToken,
      user: this.toPublicUser(user),
    };
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      roles: [...user.roles],
      ...(user.restaurantId === undefined
        ? {}
        : { restaurantId: user.restaurantId }),
    };
  }
}
