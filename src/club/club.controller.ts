import { Body, Controller, Get, Post } from '@nestjs/common';
import { ClubService } from './club.service';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Controller('coupons')
export class ClubController {
  constructor(private readonly clubService: ClubService) {}

  @Get()
  findAll() {
    return this.clubService.findAll();
  }

  @Post()
  create(@Body() dto: CreateCouponDto) {
    return this.clubService.create(dto);
  }
}
