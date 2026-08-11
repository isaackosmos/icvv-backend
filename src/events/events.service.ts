import { Injectable, NotFoundException } from '@nestjs/common';
import { Event } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const events = await this.prisma.event.findMany({
      orderBy: { date: 'asc' },
    });
    return events.map((event) => this.toEvent(event));
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new NotFoundException('Evento não encontrado');
    }
    return this.toEvent(event);
  }

  private toEvent(event: Event) {
    return {
      id: event.id,
      title: event.title,
      description: event.description ?? undefined,
      date: event.date.toISOString(),
      time: event.time,
      location: event.location,
      address: event.address,
      category: event.category,
      image: event.image ?? undefined,
      price: event.price ?? undefined,
    };
  }
}
