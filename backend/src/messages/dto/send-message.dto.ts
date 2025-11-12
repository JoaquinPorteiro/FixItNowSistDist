import { IsString, IsNumber } from 'class-validator';

export class SendMessageDto {
  @IsNumber()
  conversationId: number;

  @IsString()
  content: string;
}
