import {
    Controller,
    HttpStatus,
    Inject,
    UseInterceptors,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import {
    CreateCommentDto,
    EmptyDto,
    CommentPatterns,
    RmqAckInterceptor,
    CommentDto,
    GetCommentsDto,
    CommentsDto,
    Comment,
    UpdateCommentDto,
} from '@app/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { Sequelize } from 'sequelize-typescript';

@Controller()
export class CommentsController {
    constructor(
        private readonly commentsService: CommentsService,
        @Inject('SEQUELIZE') private readonly sequelize: Sequelize,
    ) {}

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.createComment)
    async create(
        @Payload('authorId') authorId: number,
        @Payload('data') data: CreateCommentDto,
    ) {
        await this.commentsService.checkPost(data.postId);

        const commentData = { ...data, authorId };

        let comment: Comment | null =
            await this.commentsService.create(commentData);

        const scopes = ['withAuthor'];

        comment = await this.commentsService.getById(comment.id, scopes);

        return new CommentDto(comment);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.getComments)
    async getAll(@Payload('query') query: GetCommentsDto) {
        const scopes: any = [
            { method: ['byPostId', query.postId] },
            'withAuthor',
        ];

        const count = await this.commentsService.count(scopes);

        let comments: Comment[] = [];

        if (count) {
            if (query.limit || query.offset) {
                scopes.push({ method: ['byPage', query.limit, query.offset] });
            }

            if (query.orderBy || query.orderDirection) {
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });
            }

            comments = await this.commentsService.findAll(scopes);
        }

        return new CommentsDto(count, comments);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.updateComment)
    async update(
        @Payload('authorId') authorId: number,
        @Payload('commentId') commentId: number,
        @Payload('data') data: UpdateCommentDto,
    ) {
        const scopes = ['withAuthor'];

        const comment = await this.commentsService.getById(commentId, scopes);

        if (!comment) {
            throw new RpcException({
                message: 'COMMENT_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        if (comment?.authorId !== authorId) {
            throw new RpcException({
                message: 'FORBIDDEN',
                statusCode: HttpStatus.FORBIDDEN,
                isRpcError: true,
            });
        }

        await comment.update(data);

        return new CommentDto(comment);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.deleteComment)
    async delete(
        @Payload('authorId') authorId: number,
        @Payload('commentId') commentId: number,
    ) {
        const comment = await this.commentsService.getById(commentId, [
            'withPost',
        ]);

        if (!comment) {
            throw new RpcException({
                message: 'COMMENT_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        if (
            comment?.authorId !== authorId &&
            comment.get('post').userId !== authorId
        ) {
            throw new RpcException({
                message: 'FORBIDDEN',
                statusCode: HttpStatus.FORBIDDEN,
                isRpcError: true,
            });
        }

        await comment.destroy();

        return new EmptyDto();
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.deleteCommentsByPostId)
    async deleteByPostId(@Payload('postId') postId: number) {
        await this.commentsService.deleteByPostId(postId);

        return new EmptyDto();
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(CommentPatterns.deleteCommentsByUserId)
    async deleteByUserId(@Payload('authorId') authorId: number) {
        await this.commentsService.deleteByAuthorId(authorId);

        return new EmptyDto();
    }
}
