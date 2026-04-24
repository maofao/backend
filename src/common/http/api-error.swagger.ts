import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ example: 'VALIDATION_ERROR' })
  code!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  requestId!: string;

  @ApiProperty({ example: '2026-04-25T12:00:00.000Z' })
  timestamp!: string;

  @ApiPropertyOptional({
    example: { issues: [] },
    description: 'Доп. данные (например Zod issues)',
  })
  details?: unknown;
}
