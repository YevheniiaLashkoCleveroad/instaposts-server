import { NestFactory } from '@nestjs/core';
import { PostsModule } from './posts.module';
import { RmqService, SERVICE_NAMES } from '@app/common';

async function bootstrap() {
    const app = await NestFactory.create(PostsModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.posts));

    await app.startAllMicroservices();
}

bootstrap();
