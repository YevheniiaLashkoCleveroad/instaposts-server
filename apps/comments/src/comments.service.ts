import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { BaseService, Comment, PostPatterns, SERVICE_NAMES } from '@app/common';
import { Repository } from 'sequelize-typescript';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { Transaction } from 'sequelize';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class CommentsService extends BaseService<Comment> {
    private readonly logger = new Logger(CommentsService.name);

    constructor(
        @Inject('COMMENT_MODEL') model: Repository<Comment>,
        @Inject(SERVICE_NAMES.posts) private postsClient: ClientProxy,
    ) {
        super(model);
    }

    create(data: Object, transaction?: Transaction): Promise<Comment> {
        return this.model.create({ ...data }, { transaction });
    }

    getById(
        commentId: number,
        scopes?: any[],
        transaction?: Transaction,
    ): Promise<Comment | null> {
        return this.model
            .scope(scopes || [])
            .findByPk(commentId, { transaction });
    }

    async findAll(scopes?: any[]): Promise<Comment[]> {
        return this.model.scope(scopes).findAll();
    }

    async count(scopes?: any[]): Promise<number> {
        return await this.model.scope(scopes).count();
    }

    async checkPost(postId: number): Promise<void> {
        const post = await lastValueFrom(
            this.postsClient.send(PostPatterns.getPostById, { postId }),
        ).catch((err) => {
            this.logger.error(err);
        });

        if (!post) {
            throw new RpcException({
                message: 'POST_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }
    }

    async deleteByPostId(postId: number): Promise<void> {
        this.model.destroy({ where: { postId } });
    }

    async deleteByAuthorId(authorId: number): Promise<void> {
        this.model.destroy({ where: { authorId } });
    }
}
