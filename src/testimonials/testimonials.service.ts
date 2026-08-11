import { Injectable, NotFoundException } from '@nestjs/common';
import { Testimonial } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestimonialDto } from './dto/create-testimonial.dto';

@Injectable()
export class TestimonialsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const testimonials = await this.prisma.testimonial.findMany({
      orderBy: { date: 'desc' },
    });
    return testimonials.map((testimonial) => this.toTestimonial(testimonial));
  }

  async create(dto: CreateTestimonialDto) {
    const testimonial = await this.prisma.testimonial.create({
      data: {
        name: dto.name,
        content: dto.content,
        category: dto.category,
      },
    });
    return this.toTestimonial(testimonial);
  }

  async like(id: string) {
    await this.findOrThrow(id);
    await this.prisma.testimonial.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });
  }

  async amen(id: string) {
    await this.findOrThrow(id);
    await this.prisma.testimonial.update({
      where: { id },
      data: { amens: { increment: 1 } },
    });
  }

  private async findOrThrow(id: string) {
    const testimonial = await this.prisma.testimonial.findUnique({ where: { id } });
    if (!testimonial) {
      throw new NotFoundException('Depoimento não encontrado');
    }
    return testimonial;
  }

  private toTestimonial(testimonial: Testimonial) {
    return {
      id: testimonial.id,
      name: testimonial.name,
      content: testimonial.content,
      category: testimonial.category,
      avatar: testimonial.avatar ?? undefined,
      likes: testimonial.likes,
      amens: testimonial.amens,
      date: testimonial.date.toISOString(),
    };
  }
}
