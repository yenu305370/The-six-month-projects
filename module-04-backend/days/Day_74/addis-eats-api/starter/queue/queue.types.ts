import type { MailMessage } from '../mail/mailer.js';

export type NotificationJobData = {
  kind: 'notification';
  source: 'order-confirmation' | 'order-status' | 'triage';
  message: MailMessage;
  requestId?: string;
};

export type OrphanSweepJobData = {
  kind: 'sweep-orphans';
  scheduledDate: string;
};

export type QueueJobData = NotificationJobData | OrphanSweepJobData;
