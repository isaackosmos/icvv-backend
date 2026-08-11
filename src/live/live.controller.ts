import { Body, Controller, Get, Post } from '@nestjs/common';
import { LiveService } from './live.service';
import { CreateChatMessageDto } from './dto/create-chat-message.dto';

@Controller('live/chat')
export class LiveController {
  constructor(private readonly liveService: LiveService) {}

  @Get()
  findAll() {
    return this.liveService.findAllMessages();
  }

  @Post()
  create(@Body() dto: CreateChatMessageDto) {
    return this.liveService.createMessage(dto);
  }
}
