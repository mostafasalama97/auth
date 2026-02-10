import { ApiProperty } from '@nestjs/swagger';

export class SignUpDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'Valid email address',
  })
  email: string;

  @ApiProperty({
    example: 'Mostafa salama',
    description: 'Minimum 3 characters',
    minLength: 3,
    maxLength: 100,
  })
  name: string;

  @ApiProperty({
    example: 'SecureP@ss1',
    description:
      'Minimum 8 characters, at least one letter, one number, and one special character (!@#$%^&*(),.?":{}|<>)',
    minLength: 8,
  })
  password: string;
}
