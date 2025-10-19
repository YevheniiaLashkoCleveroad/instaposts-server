import { Module } from '@nestjs/common';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { ConfigModule } from '@nestjs/config';
import { RmqModule, SequelizeModule } from '@app/common';
import { modelProviders } from './models.provider';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: './.env',
        }),
        SequelizeModule,
        RmqModule,
    ],
    controllers: [FilesController],
    providers: [FilesService, ...modelProviders],
})
export class FilesModule {}
