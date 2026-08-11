import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrayerDto } from './dto/create-prayer.dto';

@Injectable()
export class PrayerService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePrayerDto) {
    await this.prisma.prayerRequest.create({
      data: {
        name: dto.anonymous ? undefined : dto.name,
        request: dto.request,
        anonymous: dto.anonymous,
      },
    });
  }
}
