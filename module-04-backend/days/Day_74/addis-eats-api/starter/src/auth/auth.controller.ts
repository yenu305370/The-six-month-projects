import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { Public } from './public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto, RefreshDto, RegisterDto } from './auth.dto.js';

const authRateLimit =
  process.env.NODE_ENV === 'test' || process.env.VITEST === 'true' ? 10_000 : 5;

@Controller('auth')
@ApiTags('Authentication')
@ApiCommonErrorResponses()
@ApiResponse({
  status: 429,
  description: 'The authentication rate limit was exceeded.',
})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @Throttle({ default: { limit: authRateLimit, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a customer account.' })
  @ApiResponse({ status: 201, description: 'The account was created.' })
  @ApiResponse({
    status: 400,
    description: 'The email or password is invalid.',
  })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({ status: 409, description: 'The email is already registered.' })
  @ApiResponse({
    status: 429,
    description: 'The authentication rate limit was exceeded.',
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: authRateLimit, ttl: 60_000 } })
  @ApiOperation({
    summary: 'Authenticate and issue access and refresh tokens.',
  })
  @ApiResponse({ status: 200, description: 'The tokens were issued.' })
  @ApiResponse({ status: 400, description: 'The login body is invalid.' })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({
    status: 401,
    description: 'The email or password is incorrect.',
  })
  @ApiResponse({
    status: 429,
    description: 'The authentication rate limit was exceeded.',
  })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Public()
  @Throttle({ default: { limit: authRateLimit, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate the access and refresh tokens.' })
  @ApiResponse({ status: 200, description: 'The tokens were rotated.' })
  @ApiResponse({
    status: 400,
    description: 'The refresh token body is invalid.',
  })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({
    status: 401,
    description: 'The refresh token is invalid or expired.',
  })
  @ApiResponse({
    status: 429,
    description: 'The authentication rate limit was exceeded.',
  })
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto);
  }

  @Get('me')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Return the authenticated user.' })
  @ApiResponse({
    status: 401,
    description: 'The access token is missing or invalid.',
  })
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Logout and revoke the refresh session.' })
  @ApiResponse({ status: 204, description: 'The session was revoked.' })
  @ApiResponse({
    status: 401,
    description: 'The access token is missing or invalid.',
  })
  async logout(@Req() request: AuthenticatedRequest): Promise<void> {
    await this.authService.logout(request.user.id);
  }
}
