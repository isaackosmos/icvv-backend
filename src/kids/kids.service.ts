import { Injectable, NotFoundException } from '@nestjs/common';
import { Child, Room } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChildDto } from './dto/create-child.dto';

@Injectable()
export class KidsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllChildren() {
    const children = await this.prisma.child.findMany({
      orderBy: { name: 'asc' },
    });
    return children.map((child) => this.toChild(child));
  }

  async findAllRooms() {
    const rooms = await this.prisma.room.findMany({
      orderBy: { name: 'asc' },
    });
    return rooms.map((room) => this.toRoom(room));
  }

  async createChild(dto: CreateChildDto) {
    const child = await this.prisma.child.create({
      data: {
        name: dto.name,
        parentName: dto.parentName,
        parentPhone: dto.parentPhone,
        allergies: dto.allergies,
      },
    });
    return this.toChild(child);
  }

  async checkin(id: string, room: string) {
    await this.findOrThrow(id);
    await this.prisma.child.update({
      where: { id },
      data: { status: 'checkin', room },
    });
  }

  async checkout(id: string) {
    await this.findOrThrow(id);
    await this.prisma.child.update({
      where: { id },
      data: { status: 'checkout', room: null },
    });
  }

  async deleteChild(id: string) {
    await this.findOrThrow(id);
    await this.prisma.child.delete({ where: { id } });
  }

  private async findOrThrow(id: string) {
    const child = await this.prisma.child.findUnique({ where: { id } });
    if (!child) {
      throw new NotFoundException('Criança não encontrada');
    }
    return child;
  }

  private toChild(child: Child) {
    return {
      id: child.id,
      name: child.name,
      parentName: child.parentName,
      parentPhone: child.parentPhone,
      status: child.status as 'checkin' | 'checkout',
      room: child.room ?? undefined,
      allergies: child.allergies ?? undefined,
    };
  }

  private toRoom(room: Room) {
    return {
      id: room.id,
      name: room.name,
      capacity: room.capacity,
      ageRange: room.ageRange ?? undefined,
    };
  }
}
