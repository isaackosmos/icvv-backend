import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return this.toMember(user);
  }

  async updateProfile(userId: string, dto: UpdateMemberDto) {
    try {
      const user = await this.prisma.user.update({
        where: { id: userId },
        data: {
          ...dto,
          birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
          baptismDate: dto.baptismDate ? new Date(dto.baptismDate) : undefined,
          memberSince: dto.memberSince ? new Date(dto.memberSince) : undefined,
        },
      });
      return this.toMember(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email já cadastrado');
      }
      throw error;
    }
  }

  private toMember(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? undefined,
      address: user.address ?? undefined,
      birthDate: user.birthDate?.toISOString(),
      baptismDate: user.baptismDate?.toISOString(),
      ministry: user.ministry ?? undefined,
      smallGroup: user.smallGroup ?? undefined,
      role: user.role ?? undefined,
      photo: user.photo ?? undefined,
      memberSince: user.memberSince?.toISOString(),
    };
  }
}
