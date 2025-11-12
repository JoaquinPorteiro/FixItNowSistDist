import { IsString, IsEnum, IsNumber, IsOptional, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export enum PricingType {
  FIXED = 'FIXED',
  HOURLY = 'HOURLY',
  QUOTE = 'QUOTE',
}

export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY',
}

export class ServiceAreaDto {
  @IsString()
  city: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(500)
  radius?: number;
}

export class AvailabilityDto {
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @IsString()
  startTime: string; // Format: "HH:mm"

  @IsString()
  endTime: string; // Format: "HH:mm"
}

export class CreateServiceDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(PricingType)
  @IsOptional()
  pricingType?: PricingType;

  @IsNumber()
  @IsOptional()
  @Min(0)
  basePrice?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ServiceAreaDto)
  @IsOptional()
  areas?: ServiceAreaDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilityDto)
  @IsOptional()
  availability?: AvailabilityDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];
}
