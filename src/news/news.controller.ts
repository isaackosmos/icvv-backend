import { Controller, Get, Param, Query } from '@nestjs/common';
import { FindNewsDto } from './dto/find-news.dto';
import { NewsService } from './news.service';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get()
  findAll(@Query() query: FindNewsDto) {
    return this.newsService.findAll(query.page ?? 1);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.newsService.findOne(id);
  }
}
