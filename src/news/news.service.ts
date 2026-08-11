import { Injectable, NotFoundException } from '@nestjs/common';
import { News } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const PAGE_SIZE = 10;

@Injectable()
export class NewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number) {
    const news = await this.prisma.news.findMany({
      orderBy: { date: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    });
    return news.map((item) => this.toNews(item));
  }

  async findOne(id: string) {
    const news = await this.prisma.news.findUnique({ where: { id } });
    if (!news) {
      throw new NotFoundException('Notícia não encontrada');
    }
    return this.toNews(news);
  }

  private toNews(news: News) {
    return {
      id: news.id,
      title: news.title,
      excerpt: news.excerpt ?? undefined,
      content: news.content ?? undefined,
      image: news.image ?? undefined,
      date: news.date.toISOString(),
    };
  }
}
