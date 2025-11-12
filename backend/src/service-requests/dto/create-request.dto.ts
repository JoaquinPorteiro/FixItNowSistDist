import { IsString, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreateRequestDto {
  @IsNumber()
  serviceId: number;

  @IsString()
  description: string;

  @IsDateString()
  @IsOptional()
  scheduledAt?: string;
}
