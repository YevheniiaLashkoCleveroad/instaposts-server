import { Controller, Logger, UseInterceptors } from '@nestjs/common';
import { EmailsService } from './emails.service';
import { MailerService } from '@nestjs-modules/mailer';
import { EventPattern, Payload } from '@nestjs/microservices';
import {
    EmailPatterns,
    RmqAckInterceptor,
    VerificationEmailDto,
} from '@app/common';

@Controller()
export class EmailsController {
    private readonly logger = new Logger(EmailsController.name);

    constructor(
        private readonly emailsService: EmailsService,
        private readonly mailerService: MailerService,
    ) {}

    @UseInterceptors(RmqAckInterceptor)
    @EventPattern(EmailPatterns.sendVerificationEmail)
    async sendVerificationEmail(@Payload('data') data: VerificationEmailDto) {
        try {
            await this.mailerService.sendMail({
                to: data.to,
                subject: 'Verify your account',
                text: this.emailsService.getVerificationEmailText(data.token),
            });
        } catch (error) {
            this.logger.log(`Error sending email to <${data.to}>: ${error}`);
        }
    }
}
