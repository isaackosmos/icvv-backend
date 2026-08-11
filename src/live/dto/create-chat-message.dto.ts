import { IsString } from 'class-validator';

export class CreateChatMessageDto {
  @IsString()
  userId: string;

  @IsString()
  userName: string;

  @IsString()
  text: string;
}
