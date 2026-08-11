import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateCouponDto {
  @IsString()
  companyName: string;

  @IsString()
  category: string;

  @IsString()
  discount: string;

  @IsString()
  description: string;

  @IsDateString()
  expiryDate: string;

  @IsOptional()
  @IsString()
  logo?: string;

  @IsOptional()
  @IsString()
  terms?: string;
}
