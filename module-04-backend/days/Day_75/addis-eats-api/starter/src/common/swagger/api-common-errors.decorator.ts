import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

export function ApiCommonErrorResponses(): ClassDecorator {
  return applyDecorators(
    ApiResponse({
      status: 408,
      description: 'The request exceeded the five-second processing limit.',
    }),
    ApiResponse({
      status: 500,
      description: 'An unexpected server error occurred.',
    }),
  );
}
