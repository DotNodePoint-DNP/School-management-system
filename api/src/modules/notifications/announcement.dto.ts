import {
  IsIn,
  ValidateIf,
  IsString,
  IsUUID,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/decorators/trim.decorator.js';

export const audiences = [
  'PARENTS',
  'TEACHERS',
  'EVERYONE',
  'PARENT',
  'TEACHER',
] as const;
export class AudienceDto {
  @IsIn(audiences) audience!: (typeof audiences)[number];
  @ValidateIf((dto: AudienceDto) => dto.recipientId !== undefined)
  @IsUUID()
  recipientId?: string;
}
export class DirectoryDto {
  @IsIn(['PARENT', 'TEACHER']) audience!: 'PARENT' | 'TEACHER';
  @Trim() @IsString() @Length(1, 100) search!: string;
}
export class AnnouncementDto extends AudienceDto {
  @Trim() @IsString() @Length(1, 150) @Matches(/^[^\r\n]+$/) subject!: string;
  @Trim() @IsString() @Length(1, 4000) body!: string;
}
export class SendAnnouncementDto extends AnnouncementDto {
  @IsUUID() requestId!: string;
  @IsString() @MaxLength(64) @Matches(/^[a-f0-9]{64}$/) fingerprint!: string;
}
