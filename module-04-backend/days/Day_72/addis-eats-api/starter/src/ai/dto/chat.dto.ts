import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ChatDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(4000)
  message!: string;
}
