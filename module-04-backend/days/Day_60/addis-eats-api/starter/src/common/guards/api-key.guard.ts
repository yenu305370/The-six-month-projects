import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

export type AuthenticatedRequest = Request & {
  user?: { roles: string[] };
};

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const providedKey = request.headers['x-api-key'];
    const apiKey = process.env.API_KEY;
    const staffApiKey = process.env.STAFF_API_KEY;

    if (!apiKey) {
      throw new InternalServerErrorException('API_KEY is not configured');
    }
    if (typeof providedKey !== 'string' || providedKey.trim() === '') {
      throw new UnauthorizedException('API key is required');
    }

    if (staffApiKey && providedKey === staffApiKey) {
      request.user = { roles: ['staff'] };
      return true;
    }
    if (providedKey === apiKey) {
      request.user = { roles: ['customer'] };
      return true;
    }

    throw new ForbiddenException('API key is invalid');
  }
}
