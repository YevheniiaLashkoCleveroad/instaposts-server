import { Inject, Injectable } from '@nestjs/common';
import { BaseService, File } from '@app/common';
import { Repository } from 'sequelize-typescript';

@Injectable()
export class FilesService extends BaseService<File> {
    constructor(@Inject('FILE_MODEL') model: Repository<File>) {
        super(model);
    }

    async saveFile(data: any): Promise<File> {
        return this.model.create({ ...data });
    }

    async findById(id: number, scopes?: any[]): Promise<File | null> {
        return await this.model.scope(scopes).findByPk(id);
    }
}
