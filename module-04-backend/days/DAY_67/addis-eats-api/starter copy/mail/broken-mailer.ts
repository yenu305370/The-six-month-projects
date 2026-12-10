import type { MailerService, MailMessage } from './mailer.js';

export class BrokenMailerService implements MailerService {
  async send(_message: MailMessage): Promise<void> {
    throw new Error('Mail delivery deliberately unavailable');
  }
}
