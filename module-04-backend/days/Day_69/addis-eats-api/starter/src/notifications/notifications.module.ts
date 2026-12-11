import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { NotificationsService } from './notifications.service.js';
import {
  BrokenMailerService,
  ConsoleMailerService,
  MAILER_SERVICE,
  type MailerService,
} from '../../mail/index.js';

@Module({
  imports: [UsersModule],
  providers: [
    NotificationsService,
    {
      provide: MAILER_SERVICE,
      useFactory: (): MailerService =>
        process.env.MAILER_MODE?.trim().toLowerCase() === 'broken'
          ? new BrokenMailerService()
          : new ConsoleMailerService(),
    },
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
