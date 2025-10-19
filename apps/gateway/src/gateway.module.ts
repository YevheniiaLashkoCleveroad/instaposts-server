import { Module } from '@nestjs/common';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { ConfigModule } from '@nestjs/config';
import { guardProviders, RmqModule, SERVICE_NAMES } from '@app/common';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        RmqModule.register({ name: SERVICE_NAMES.users }),
        RmqModule.register({ name: SERVICE_NAMES.sessions }),
        RmqModule.register({ name: SERVICE_NAMES.posts }),
        RmqModule.register({ name: SERVICE_NAMES.comments }),
    ],
    controllers: [GatewayController],
    providers: [GatewayService, ...guardProviders],
})
export class GatewayModule {}
