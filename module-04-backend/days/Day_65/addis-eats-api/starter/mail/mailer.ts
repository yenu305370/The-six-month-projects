export type MailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey: string;
};

export type SendMailOptions = MailMessage;

export interface MailerService {
  send(message: MailMessage): Promise<void>;
}

export const MAILER_SERVICE = Symbol('MAILER_SERVICE');
