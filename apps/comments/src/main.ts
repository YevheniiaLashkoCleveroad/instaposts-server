import { NestFactory } from '@nestjs/core';
import { CommentsModule } from './comments.module';
import { RmqService, SERVICE_NAMES } from '@app/common';

async function bootstrap() {
    const app = await NestFactory.create(CommentsModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.comments));

    await app.startAllMicroservices();
}

bootstrap();
