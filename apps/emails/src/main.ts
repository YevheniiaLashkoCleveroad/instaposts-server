import { NestFactory } from '@nestjs/core';
import { EmailsModule } from './emails.module';
import { RmqService, SERVICE_NAMES } from '@app/common';

async function bootstrap() {
    const app = await NestFactory.create(EmailsModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.emails));

    await app.startAllMicroservices();
}

bootstrap();
