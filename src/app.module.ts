import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { MembersModule } from './members/members.module';
import { EventsModule } from './events/events.module';
import { NewsModule } from './news/news.module';
import { PrayerModule } from './prayer/prayer.module';
import { TestimonialsModule } from './testimonials/testimonials.module';
import { KidsModule } from './kids/kids.module';
import { ClubModule } from './club/club.module';
import { LiveModule } from './live/live.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    MembersModule,
    EventsModule,
    NewsModule,
    PrayerModule,
    TestimonialsModule,
    KidsModule,
    ClubModule,
    LiveModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
