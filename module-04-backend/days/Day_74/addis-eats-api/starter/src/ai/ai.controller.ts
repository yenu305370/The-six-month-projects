import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/roles.decorator.js';
import { ApiCommonErrorResponses } from '../common/swagger/api-common-errors.decorator.js';
import { AiService } from './ai.service.js';
import { ChatDto } from './dto/chat.dto.js';

@Controller('ai')
@ApiTags('AI')
@ApiBearerAuth('bearer')
@ApiCommonErrorResponses()
@ApiResponse({
  status: 429,
  description: 'The request rate limit was exceeded.',
})
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @Roles('customer', 'restaurant', 'courier', 'staff')
  @ApiOperation({ summary: 'Send a message to Gemini AI.' })
  @ApiResponse({ status: 200, description: 'The Gemini response.' })
  @ApiResponse({ status: 400, description: 'The chat message is invalid.' })
  @ApiResponse({
    status: 401,
    description: 'A valid bearer access token is required.',
  })
  @ApiResponse({
    status: 403,
    description: 'The user does not have a chat role.',
  })
  @ApiResponse({
    status: 413,
    description: 'The request body exceeds the 16 KiB limit.',
  })
  @ApiResponse({ status: 503, description: 'Gemini AI is not configured.' })
  chat(@Body() dto: ChatDto) {
    return this.aiService.chat(dto.message);
  }
}
