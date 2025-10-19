import { Module } from '@nestjs/common';
import { EmailsController } from './emails.controller';
import { EmailsService } from './emails.service';
import { ConfigModule } from '@nestjs/config';
import { mailerModuleInstance, RmqModule } from '@app/common';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        RmqModule,
        mailerModuleInstance,
    ],
    controllers: [EmailsController],
    providers: [EmailsService],
})
export class EmailsModule {}
