import { IsString } from 'class-validator';

export class CreateTestimonialDto {
  @IsString()
  name: string;

  @IsString()
  content: string;

  @IsString()
  category: string;
}
