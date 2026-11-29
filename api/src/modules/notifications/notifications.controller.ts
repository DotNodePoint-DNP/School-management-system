import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator.js';
import {
  AnnouncementDto,
  DirectoryDto,
  SendAnnouncementDto,
} from './announcement.dto.js';
import { NotificationsService } from './notifications.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private service: NotificationsService) {}
  @Get() inbox(@CurrentUser() actor: AuthUser, @Query() q: PaginationQueryDto) {
    return this.service.inbox(actor, q);
  }
  @Get('unread') async unread(@CurrentUser() actor: AuthUser) {
    return { count: await this.service.unread(actor) };
  }
  @Post('read-all') readAll(@CurrentUser() actor: AuthUser) {
    return this.service.read(actor);
  }
  @Post(':id/read') read(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.read(actor, id);
  }
  @Get('settings') @RequirePermissions('notifications:send') settings() {
    return this.service.settings();
  }
  @Get('directory') @RequirePermissions('notifications:send') directory(
    @Query() q: DirectoryDto,
  ) {
    return this.service.directory(q);
  }
  @Post('preview') @RequirePermissions('notifications:send') preview(
    @Body() dto: AnnouncementDto,
  ) {
    return this.service.preview(dto);
  }
  @Post('announcements') @RequirePermissions('notifications:send') send(
    @Body() dto: SendAnnouncementDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.send(dto, actor);
  }
  @Get('history') @RequirePermissions('notifications:history') history(
    @Query() q: PaginationQueryDto,
  ) {
    return this.service.history(q);
  }
  @Post(':id/retry')
  @RequirePermissions('notifications:history', 'notifications:send')
  retry(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.service.retry(id, actor);
  }
}
