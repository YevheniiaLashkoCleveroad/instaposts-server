import { NestFactory } from '@nestjs/core';
import { FilesModule } from './files.module';
import { RmqService, SERVICE_NAMES } from '@app/common';

async function bootstrap() {
    const app = await NestFactory.create(FilesModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.files));

    await app.startAllMicroservices();
}

bootstrap();
