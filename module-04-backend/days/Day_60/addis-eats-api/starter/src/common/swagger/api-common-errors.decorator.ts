import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

export function ApiCommonErrorResponses(): ClassDecorator {
  return applyDecorators(
    ApiResponse({
      status: 401,
      description: 'No API key was provided.',
    }),
    ApiResponse({
      status: 403,
      description:
        'The API key is invalid or does not grant the required role.',
    }),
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
