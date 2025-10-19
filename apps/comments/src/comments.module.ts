import { Module } from '@nestjs/common';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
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
        RmqModule.register({ name: SERVICE_NAMES.posts }),
    ],
    controllers: [CommentsController],
    providers: [CommentsService, ...modelProviders],
})
export class CommentsModule {}
