import { Injectable } from '@nestjs/common';
import { Coupon } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class ClubService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const coupons = await this.prisma.coupon.findMany({
      orderBy: { expiryDate: 'asc' },
    });
    return coupons.map((coupon) => this.toCoupon(coupon));
  }

  async create(dto: CreateCouponDto) {
    const coupon = await this.prisma.coupon.create({
      data: {
        companyName: dto.companyName,
        category: dto.category,
        discount: dto.discount,
        description: dto.description,
        expiryDate: new Date(dto.expiryDate),
        logo: dto.logo,
        terms: dto.terms,
      },
    });
    return this.toCoupon(coupon);
  }

  private toCoupon(coupon: Coupon) {
    return {
      id: coupon.id,
      companyName: coupon.companyName,
      category: coupon.category,
      discount: coupon.discount,
      description: coupon.description,
      expiryDate: coupon.expiryDate.toISOString(),
      logo: coupon.logo ?? undefined,
      terms: coupon.terms ?? undefined,
    };
  }
}
