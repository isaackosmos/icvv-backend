import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CreatePrayerDto } from './dto/create-prayer.dto';
import { PrayerService } from './prayer.service';

@Controller('prayer')
export class PrayerController {
  constructor(private readonly prayerService: PrayerService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  create(@Body() dto: CreatePrayerDto) {
    return this.prayerService.create(dto);
  }
}
