import { NestFactory } from '@nestjs/core';
import { UsersModule } from './users.module';
import { RmqService } from '@app/common/rabbitMQ/rmq.service';
import { SERVICE_NAMES } from '@app/common/resources/services/constants.resource';

async function bootstrap() {
    const app = await NestFactory.create(UsersModule);

    const rmqService = app.get<RmqService>(RmqService);

    app.connectMicroservice(rmqService.getOptions(SERVICE_NAMES.users));

    await app.startAllMicroservices();
}

bootstrap();
