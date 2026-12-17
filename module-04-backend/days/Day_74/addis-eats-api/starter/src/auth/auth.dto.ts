import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'customer@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    minLength: 12,
    maxLength: 128,
    writeOnly: true,
    example: 'TrainingPass-123!',
  })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;
}

export class LoginDto {
  @ApiProperty({ example: 'customer@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    writeOnly: true,
    example: 'TrainingPass-123!',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class RefreshDto {
  @ApiProperty({
    writeOnly: true,
    minLength: 32,
    maxLength: 4096,
    example: 'replace-this-with-the-refresh-token-returned-by-login',
  })
  @IsString()
  @MinLength(32)
  @MaxLength(4096)
  refreshToken!: string;
}
