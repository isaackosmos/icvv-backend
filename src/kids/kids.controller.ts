import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { KidsService } from './kids.service';
import { CreateChildDto } from './dto/create-child.dto';
import { CheckinDto } from './dto/checkin.dto';

@Controller('kids')
export class KidsController {
  constructor(private readonly kidsService: KidsService) {}

  @Get('children')
  findAllChildren() {
    return this.kidsService.findAllChildren();
  }

  @Get('rooms')
  findAllRooms() {
    return this.kidsService.findAllRooms();
  }

  @Post('children')
  createChild(@Body() dto: CreateChildDto) {
    return this.kidsService.createChild(dto);
  }

  @Post('children/:id/checkin')
  @HttpCode(HttpStatus.NO_CONTENT)
  checkin(@Param('id') id: string, @Body() dto: CheckinDto) {
    return this.kidsService.checkin(id, dto.room);
  }

  @Post('children/:id/checkout')
  @HttpCode(HttpStatus.NO_CONTENT)
  checkout(@Param('id') id: string) {
    return this.kidsService.checkout(id);
  }

  @Delete('children/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteChild(@Param('id') id: string) {
    return this.kidsService.deleteChild(id);
  }
}
