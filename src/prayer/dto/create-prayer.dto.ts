import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreatePrayerDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  request: string;

  @IsBoolean()
  anonymous: boolean;
}
