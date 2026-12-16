import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';

/** Sends plain emails over SMTP. Without SMTP settings, development prints them to the console instead. */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async send(to: string, subject: string, text: string) {
    const host = this.config.get<string>('SMTP_HOST');
    if (!host) {
      if (process.env.NODE_ENV === 'production') {
        this.logger.error('SMTP_HOST is not set, so no email can be sent');
        throw new ServiceUnavailableException('Could not send the email');
      }
      this.logger.warn(`No SMTP_HOST set. Email to ${to}:\n${subject}\n${text}`);
      return;
    }

    const port = Number(this.config.get('SMTP_PORT')) || 587;
    const user = this.config.get<string>('SMTP_USER');
    const transport = createTransport({
      host,
      port,
      secure: port === 465,
      // On 587 the connection starts in the clear, so refuse to go on without TLS.
      requireTLS: port !== 465,
      auth: { user, pass: this.config.get<string>('SMTP_PASS') },
      connectionTimeout: 10_000,
      socketTimeout: 15_000,
    });
    try {
      await transport.sendMail({ from: this.config.get<string>('MAIL_FROM') || user, to, subject, text });
    } catch (error) {
      this.logger.error('Sending an email failed', error);
      throw new ServiceUnavailableException('Could not send the email');
    }
  }
}
