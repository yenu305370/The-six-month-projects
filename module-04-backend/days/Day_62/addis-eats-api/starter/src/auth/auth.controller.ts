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
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { Public } from './public.decorator.js';
import { AuthService } from './auth.service.js';
import { LoginDto, RefreshDto, RegisterDto } from './auth.dto.js';

@Controller('auth')
@ApiTags('Authentication')
@ApiCommonErrorResponses()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a customer account.' })
  @ApiResponse({ status: 201, description: 'The account was created.' })
  @ApiResponse({ status: 409, description: 'The email is already registered.' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({ summary: 'Authenticate and issue access and refresh tokens.' })
  @ApiResponse({ status: 200, description: 'The tokens were issued.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Public()
  @ApiOperation({ summary: 'Rotate the access and refresh tokens.' })
  @ApiResponse({ status: 200, description: 'The tokens were rotated.' })
  refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto);
  }

  @Get('me')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'Return the authenticated user.' })
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }
}
