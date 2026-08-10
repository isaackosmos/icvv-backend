import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MembersService } from './members.service';

interface AuthenticatedRequest extends Request {
  user: { userId: string; email: string };
}

@Controller('members')
@UseGuards(JwtAuthGuard)
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get('me')
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.membersService.getProfile(req.user.userId);
  }

  @Put('me')
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.membersService.updateProfile(req.user.userId, dto);
  }
}
