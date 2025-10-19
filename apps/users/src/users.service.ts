import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { BaseService } from '@app/common/base/base.service';
import { User } from '@app/common/database/models/users/user.entity';
import { Repository } from 'sequelize-typescript';
import { CreateUserDto } from '@app/common/database/models/users/create-user.dto';
import { Transaction } from 'sequelize/types';
import {
    CommentPatterns,
    EmailPatterns,
    FilePatterns,
    PostPatterns,
    SERVICE_NAMES,
    UserBlock,
    UserSubscription,
    VerificationEmailDto,
} from '@app/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import Redis from 'ioredis';
import { RedisService } from '@liaoliaots/nestjs-redis';
import { randomBytes } from 'crypto';
import { lastValueFrom } from 'rxjs';
import { Op } from 'sequelize';

@Injectable()
export class UsersService extends BaseService<User> {
    private readonly logger = new Logger(UsersService.name);
    private readonly redisClient: Redis;

    constructor(
        @Inject('USER_MODEL') model: Repository<User>,
        @Inject('USER_SUBSCRIPTION_MODEL')
        private readonly userSubscriptionModel: Repository<UserSubscription>,
        @Inject('USER_BLOCK_MODEL')
        private readonly userBlockModel: Repository<UserBlock>,
        private readonly redisService: RedisService,
        @Inject(SERVICE_NAMES.emails) private emailsClient: ClientProxy,
        @Inject(SERVICE_NAMES.files) private filesClient: ClientProxy,
        @Inject(SERVICE_NAMES.posts) private postsClient: ClientProxy,
        @Inject(SERVICE_NAMES.comments) private commentsClient: ClientProxy,
    ) {
        super(model);
        this.redisClient = redisService.getOrThrow();
    }

    getUserByEmail(email: string, scopes?: any[]): Promise<User | null> {
        return this.model.scope(scopes || []).findOne({
            where: {
                email,
            },
        });
    }

    create(body: CreateUserDto): Promise<User> {
        return this.model.create({ ...body });
    }

    getUser(
        userId: number,
        scopes?: any[],
        transaction?: Transaction,
    ): Promise<User | null> {
        return this.model.scope(scopes || []).findByPk(userId, { transaction });
    }

    async generateVerificationToken(userId: number): Promise<string> {
        const key = `verify:${userId}`;
        const lifeTime = 60 * 15;

        const token = randomBytes(32).toString('hex');

        await this.redisClient.set(key, token, 'EX', lifeTime);

        return token;
    }

    async sendVerificationEmail(user: User) {
        const token = await this.generateVerificationToken(user.id);

        this.emailsClient.emit(EmailPatterns.sendVerificationEmail, {
            data: new VerificationEmailDto({
                to: user.email,
                token,
            }),
        });
    }

    async verifyToken(user: User, token: string): Promise<boolean> {
        const key = `verify:${user.id}`;

        const storedToken = await this.redisClient.get(key);

        if (token === storedToken) {
            await this.redisClient.del(key);

            return true;
        }

        return false;
    }

    async findAll(scopes?: any[]): Promise<User[]> {
        return this.model.scope(scopes).findAll();
    }

    async count(scopes?: any[]): Promise<number> {
        return await this.model.scope(scopes).count({
            distinct: true,
            col: 'User.id',
        });
    }

    async saveAvatar(user: User, data: object): Promise<number> {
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

        if (user.fileId) {
            try {
                this.filesClient.emit(FilePatterns.deleteFile, {
                    fileId: user.fileId,
                });
            } catch (error) {
                this.logger.error(error);
            }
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

    async subscribeToUser(
        userId: number,
        subscribedToUserId: number,
        transaction: Transaction,
    ): Promise<UserSubscription> {
        return this.userSubscriptionModel.create(
            { userId, subscribedToUserId },
            { transaction },
        );
    }

    async blockUser(
        userId: number,
        blockedUserId: number,
        transaction: Transaction,
    ): Promise<UserBlock> {
        return this.userBlockModel.create(
            { userId, blockedUserId },
            { transaction },
        );
    }

    async getSubscription(
        userId: number,
        subscribedToUserId: number,
        transaction: Transaction,
    ): Promise<UserSubscription | null> {
        return this.userSubscriptionModel.findOne({
            where: {
                userId,
                subscribedToUserId,
            },
            transaction,
        });
    }

    async getBlock(
        userId: number,
        blockedUserId: number,
        transaction: Transaction,
    ): Promise<UserBlock | null> {
        return this.userBlockModel.findOne({
            where: {
                userId,
                blockedUserId,
            },
            transaction,
        });
    }

    async validateUsers(
        firstUserId: number,
        secondUserId: number,
        transaction: Transaction,
    ): Promise<void> {
        const user = await this.getUser(firstUserId, [], transaction);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        const subscribeToUser = await this.getUser(
            secondUserId,
            [],
            transaction,
        );

        if (!subscribeToUser) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }
    }

    async cleanupUserRelations(
        userId: number,
        transaction: Transaction,
    ): Promise<void> {
        await this.userSubscriptionModel.destroy({
            where: {
                [Op.or]: [{ userId }, { subscribedToUserId: userId }],
            },
            transaction,
        });

        await this.userBlockModel.destroy({
            where: {
                [Op.or]: [{ userId }, { blockedUserId: userId }],
            },
            transaction,
        });
    }

    async cleanupExternalRelations(userId: number): Promise<void> {
        try {
            await lastValueFrom(
                this.postsClient.send(PostPatterns.deletePostsByUserId, {
                    userId,
                }),
            );
        } catch (error) {
            this.logger.error(
                `Failed to delete posts of user ${userId}`,
                error,
            );
            throw new RpcException({
                message: 'FAILED_TO_DELETE_POSTS',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        }

        try {
            await lastValueFrom(
                this.commentsClient.send(
                    CommentPatterns.deleteCommentsByUserId,
                    {
                        authorId: userId,
                    },
                ),
            );
        } catch (error) {
            this.logger.error(
                `Failed to delete comments of user ${userId}`,
                error,
            );
            throw new RpcException({
                message: 'FAILED_TO_DELETE_COMMENTS',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        }
    }
}
