import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ConfigModule } from '@nestjs/config';
import { RmqModule } from '@app/common/rabbitMQ/rmq.module';
import { SequelizeModule } from '@app/common/database/sequelize.module';
import { modelProviders } from './models.provider';
import { redisModuleInstance, SERVICE_NAMES } from '@app/common';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        SequelizeModule,
        RmqModule,
        redisModuleInstance,
        RmqModule.register({ name: SERVICE_NAMES.emails }),
        RmqModule.register({ name: SERVICE_NAMES.files }),
        RmqModule.register({ name: SERVICE_NAMES.posts }),
        RmqModule.register({ name: SERVICE_NAMES.comments }),
    ],
    controllers: [UsersController],
    providers: [UsersService, ...modelProviders],
})
export class UsersModule {}
