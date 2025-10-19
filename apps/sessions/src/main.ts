import { NestFactory } from '@nestjs/core';
import { SessionsModule } from './sessions.module';
import { RmqService, SERVICE_NAMES } from '@app/common';

async function bootstrap() {
    const app = await NestFactory.create(SessionsModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.sessions));

    await app.startAllMicroservices();
}

bootstrap();
