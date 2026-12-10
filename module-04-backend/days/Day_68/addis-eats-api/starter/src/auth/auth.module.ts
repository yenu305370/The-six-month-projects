import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module.js';
import {
  JWT_CONFIGURATION,
  readJwtConfiguration,
} from './auth.types.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { JwtStrategy } from './jwt.strategy.js';

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: () => {
        const configuration = readJwtConfiguration();
        return {
          secret: configuration.accessSecret,
          signOptions: {
            algorithm: 'HS256' as const,
            expiresIn: configuration.accessTtlSeconds,
          },
          verifyOptions: { algorithms: ['HS256'] },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    { provide: JWT_CONFIGURATION, useFactory: readJwtConfiguration },
    AuthService,
    JwtAuthGuard,
    JwtStrategy,
  ],
  exports: [JwtAuthGuard, JwtModule, JWT_CONFIGURATION],
})
export class AuthModule {}
