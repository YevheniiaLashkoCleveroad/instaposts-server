import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { ConfigModule } from '@nestjs/config';
import { RmqModule, SequelizeModule, SERVICE_NAMES } from '@app/common';
import { modelProviders } from './models.provider';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        SequelizeModule,
        RmqModule,
        RmqModule.register({ name: SERVICE_NAMES.users }),
        RmqModule.register({ name: SERVICE_NAMES.files }),
        RmqModule.register({ name: SERVICE_NAMES.comments }),
    ],
    controllers: [PostsController],
    providers: [PostsService, ...modelProviders],
})
export class PostsModule {}
