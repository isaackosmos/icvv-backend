import { IsString } from 'class-validator';

export class CheckinDto {
  @IsString()
  room: string;
}
