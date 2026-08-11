import { IsOptional, IsString } from 'class-validator';

export class CreateChildDto {
  @IsString()
  name: string;

  @IsString()
  parentName: string;

  @IsString()
  parentPhone: string;

  @IsOptional()
  @IsString()
  allergies?: string;
}
