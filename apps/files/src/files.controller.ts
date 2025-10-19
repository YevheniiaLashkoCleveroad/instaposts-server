import { Controller, Logger, UseInterceptors } from '@nestjs/common';
import { FilesService } from './files.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FilePatterns, RmqAckInterceptor } from '@app/common';
import path from 'node:path';
import * as fs from 'node:fs';

@Controller()
export class FilesController {
    private readonly logger = new Logger(FilesController.name);

    constructor(private readonly filesService: FilesService) {}

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(FilePatterns.saveFile)
    async saveFile(@Payload('data') data: any): Promise<void> {
        const file = await this.filesService.saveFile(data);

        return file.id;
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(FilePatterns.deleteFile)
    async deleteFile(@Payload('fileId') fileId: number) {
        const file = await this.filesService.findById(fileId, []);

        if (!file) return;

        const filePath = path.resolve(`./${file.url}`);

        try {
            fs.unlinkSync(filePath);
        } catch (e) {
            this.logger.error('File already removed or missing:', filePath);
        }

        await file.destroy();
    }
}
