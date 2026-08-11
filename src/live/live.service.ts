import { Injectable } from '@nestjs/common';
import { ChatMessage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';

@Injectable()
export class LiveService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllMessages() {
    const messages = await this.prisma.chatMessage.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return messages.map((message) => this.toChatMessage(message));
  }

  async createMessage(dto: CreateChatMessageDto) {
    const message = await this.prisma.chatMessage.create({
      data: {
        userId: dto.userId,
        userName: dto.userName,
        text: dto.text,
      },
    });
    return this.toChatMessage(message);
  }

  private toChatMessage(message: ChatMessage) {
    return {
      id: message.id,
      userId: message.userId,
      userName: message.userName,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
    };
  }
}
