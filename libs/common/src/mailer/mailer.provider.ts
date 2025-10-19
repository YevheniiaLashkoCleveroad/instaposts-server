import { DynamicModule } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';

export const mailerModuleInstance: DynamicModule = MailerModule.forRootAsync({
    inject: [ConfigService],
    useFactory: async (configService: ConfigService) => ({
        transport: {
            host: configService.get('SMTP_HOST'),
            port: configService.get<number>('SMTP_PORT') || 465,
            secure: true,
            auth: {
                user: configService.get('SMTP_USER'),
                pass: configService.get('SMTP_PASSWORD'),
            },
        },
        defaults: {
            from: `"${configService.get('EMAIL_FROM_NAME')}" <${configService.get('EMAIL_FROM_ADDRESS')}>`,
        },
    }),
});
