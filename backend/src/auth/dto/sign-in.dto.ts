import { ApiProperty } from '@nestjs/swagger';

export class SignInDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Valid email address',
  })
  email: string;

  @ApiProperty({
    example: 'SecureP@ss1',
    description: 'User password',
    minLength: 1,
  })
  password: string;
}
