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
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @Roles('customer', 'restaurant', 'courier', 'staff')
  @ApiOperation({ summary: 'Send a message to Gemini AI.' })
  @ApiResponse({ status: 200, description: 'The Gemini response.' })
  @ApiResponse({ status: 503, description: 'Gemini AI is not configured.' })
  chat(@Body() dto: ChatDto) {
    return this.aiService.chat(dto.message);
  }
}
