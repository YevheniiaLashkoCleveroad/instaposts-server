import { Module } from '@nestjs/common';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';
import { ConfigModule } from '@nestjs/config';
import {
    guardProviders,
    redisModuleInstance,
    RmqModule,
    SequelizeModule,
    SERVICE_NAMES,
} from '@app/common';
import { modelProviders } from '../../users/src/models.provider';
import { JwtService } from '@nestjs/jwt';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        SequelizeModule,
        redisModuleInstance,
        RmqModule,
        RmqModule.register({ name: SERVICE_NAMES.sessions }),
        RmqModule.register({ name: SERVICE_NAMES.emails }),
        RmqModule.register({ name: SERVICE_NAMES.files }),
        RmqModule.register({ name: SERVICE_NAMES.users }),
    ],
    controllers: [SessionsController],
    providers: [
        SessionsService,
        JwtService,
        ...modelProviders,
        ...guardProviders,
    ],
})
export class SessionsModule {}
