import { Controller, Get, HttpCode, HttpStatus, Param, Post, Body } from '@nestjs/common';
import { TestimonialsService } from './testimonials.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';

@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonialsService: TestimonialsService) {}

  @Get()
  findAll() {
    return this.testimonialsService.findAll();
  }

  @Post()
  create(@Body() dto: CreateTestimonialDto) {
    return this.testimonialsService.create(dto);
  }

  @Post(':id/like')
  @HttpCode(HttpStatus.NO_CONTENT)
  like(@Param('id') id: string) {
    return this.testimonialsService.like(id);
  }

  @Post(':id/amen')
  @HttpCode(HttpStatus.NO_CONTENT)
  amen(@Param('id') id: string) {
    return this.testimonialsService.amen(id);
  }
}
