import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import {
    BaseService,
    CommentPatterns,
    FilePatterns,
    Post,
    SERVICE_NAMES,
    UserPatterns,
} from '@app/common';
import { Transaction } from 'sequelize';
import { lastValueFrom } from 'rxjs';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { Repository } from 'sequelize-typescript';

@Injectable()
export class PostsService extends BaseService<Post> {
    private readonly logger = new Logger(PostsService.name);

    constructor(
        @Inject('POST_MODEL') model: Repository<Post>,
        @Inject(SERVICE_NAMES.files) private filesClient: ClientProxy,
        @Inject(SERVICE_NAMES.users) private usersClient: ClientProxy,
        @Inject(SERVICE_NAMES.comments) private commentsClient: ClientProxy,
    ) {
        super(model);
    }

    create(data: object, transaction?: Transaction): Promise<Post> {
        return this.model.create({ ...data }, { transaction });
    }

    getById(
        postId: number,
        scopes?: any[],
        transaction?: Transaction,
    ): Promise<Post | null> {
        return this.model.scope(scopes || []).findByPk(postId, { transaction });
    }

    async findAll(scopes?: any[]): Promise<Post[]> {
        return this.model.scope(scopes).findAll();
    }

    async count(scopes?: any[]): Promise<number> {
        return await this.model.scope(scopes).count();
    }

    async saveFile(data: object): Promise<number> {
        const newFileId = await lastValueFrom(
            this.filesClient.send(FilePatterns.saveFile, { data }),
        ).catch((err) => {
            this.logger.error(err);
            throw new RpcException({
                message: 'FAILED_TO_SAVE_FILE',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        });

        if (!newFileId) {
            throw new RpcException({
                message: 'FAILED_TO_SAVE_FILE',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        }

        return newFileId;
    }

    async deleteFile(fileId: number): Promise<void> {
        try {
            this.filesClient.emit(FilePatterns.deleteFile, {
                fileId,
            });
        } catch (error) {
            this.logger.error(error);
        }
    }

    async getUserIdsForFeed(userId: number): Promise<any> {
        return lastValueFrom(
            this.usersClient.send(UserPatterns.getUserIdsForFeed, {
                userId,
            }),
        );
    }

    async deleteAdditionalInfo(postId: number): Promise<void> {
        return lastValueFrom(
            this.commentsClient.send(CommentPatterns.deleteCommentsByPostId, {
                postId,
            }),
        );
    }

    async deleteByUserId(userId: number): Promise<void> {
        const posts = await this.findAll([{ method: ['byUserIds', [userId]] }]);

        for (const post of posts) {
            await this.deleteAdditionalInfo(post.id);
            await this.deleteFile(post.fileId);
        }

        this.model.destroy({ where: { userId } });
    }
}
