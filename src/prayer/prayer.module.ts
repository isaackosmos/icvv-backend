import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PrayerController } from './prayer.controller';
import { PrayerService } from './prayer.service';

@Module({
  imports: [PrismaModule],
  controllers: [PrayerController],
  providers: [PrayerService],
})
export class PrayerModule {}
