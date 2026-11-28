import { ApiProperty } from '@nestjs/swagger';

export class ErrorBody {
  @ApiProperty({ example: 409 })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Seats 1/3 are taken',
  })
  message: string | string[];

  @ApiProperty({ example: 'Conflict' })
  error: string;

  @ApiProperty({
    example: '/showings/1b4e28ba-2fa1-4d3b-a3f5-ef19b5a7633b/bookings',
  })
  path: string;

  @ApiProperty({ example: '2030-09-01T17:00:00.000Z' })
  timestamp: string;
}
