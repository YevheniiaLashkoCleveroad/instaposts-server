import {
    Controller,
    HttpStatus,
    Inject,
    UseInterceptors,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { Sequelize } from 'sequelize-typescript';
import {
    CreateOrUpdatePostDto,
    EmptyDto,
    GetPostsDto,
    IFileData,
    Post,
    PostDto,
    PostPatterns,
    PostsDto,
    RmqAckInterceptor,
} from '@app/common';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';

@Controller()
export class PostsController {
    constructor(
        private readonly postsService: PostsService,
        @Inject('SEQUELIZE') private readonly sequelize: Sequelize,
    ) {}

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.createPost)
    async create(
        @Payload('userId') userId: number,
        @Payload('data') data: CreateOrUpdatePostDto,
        @Payload('fileData') fileData: IFileData,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            if (!fileData) {
                throw new RpcException({
                    message: 'MISSING_FILE',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            const postData: Record<string, any> = { ...data, userId };

            postData.fileId = await this.postsService.saveFile(fileData);

            let post: Post | null = await this.postsService.create(
                postData,
                transaction,
            );

            const scopes = ['withFile', 'withAuthor'];

            post = await this.postsService.getById(
                post.id,
                scopes,
                transaction,
            );

            return new PostDto(post);
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.getPosts)
    async getAll(@Payload('query') query: GetPostsDto) {
        const scopes: any = [];

        const userIds = [query.userId];

        if (query.isFeed) {
            const userIdsToAdd = await this.postsService.getUserIdsForFeed(
                query.userId,
            );
            userIds.push(...userIdsToAdd);
        }

        scopes.push({ method: ['byUserIds', userIds] });

        const count = await this.postsService.count(scopes);

        let posts: Post[] = [];

        if (count) {
            scopes.push(
                {
                    method: [
                        'withCommentsCount',
                        {
                            withFile: true,
                            withAuthor: true,
                            withAuthorAvatar: true,
                        },
                    ],
                },
                'withFile',
                'withAuthor',
            );

            if (query.limit || query.offset) {
                scopes.push({ method: ['byPage', query.limit, query.offset] });
            }

            if (query.orderBy || query.orderDirection) {
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });
            }

            posts = await this.postsService.findAll(scopes);
        }

        return new PostsDto(count, posts);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.getPostById)
    async getPostById(@Payload('postId') postId: number) {
        const scopes = ['withFile', 'withAuthor'];

        const post = await this.postsService.getById(postId, scopes);

        if (!post) {
            throw new RpcException({
                message: 'POST_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }
        return new PostDto(post);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.updatePost)
    async update(
        @Payload('userId') userId: number,
        @Payload('postId') postId: number,
        @Payload('data') data: CreateOrUpdatePostDto,
    ) {
        const scopes = ['withFile', 'withAuthor'];

        const post = await this.postsService.getById(postId, scopes);

        if (!post) {
            throw new RpcException({
                message: 'POST_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        if (post?.userId !== userId) {
            throw new RpcException({
                message: 'FORBIDDEN',
                statusCode: HttpStatus.FORBIDDEN,
                isRpcError: true,
            });
        }

        await post.update(data);

        return new PostDto(post);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.deletePost)
    async delete(
        @Payload('userId') userId: number,
        @Payload('postId') postId: number,
    ) {
        const post = await this.postsService.getById(postId);

        if (!post) {
            throw new RpcException({
                message: 'POST_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        if (post?.userId !== userId) {
            throw new RpcException({
                message: 'FORBIDDEN',
                statusCode: HttpStatus.FORBIDDEN,
                isRpcError: true,
            });
        }

        await this.postsService.deleteAdditionalInfo(postId);

        await post.destroy();

        await this.postsService.deleteFile(post.fileId);

        return new EmptyDto();
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(PostPatterns.deletePostsByUserId)
    async deleteByUserId(@Payload('userId') userId: number) {
        await this.postsService.deleteByUserId(userId);
        return new EmptyDto();
    }
}
