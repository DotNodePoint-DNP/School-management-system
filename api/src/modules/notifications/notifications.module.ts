import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsService } from './notifications.service.js';
import { DeliveryWorker } from './delivery.worker.js';

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService, DeliveryWorker],
  exports: [NotificationsService],
})
export class NotificationsModule {}
