import {
    Controller,
    HttpStatus,
    Inject,
    UseInterceptors,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';
import { CreateUserDto } from '@app/common/database/models/users/create-user.dto';
import {
    EmptyDto,
    GetUsersDto,
    IFileData,
    RmqAckInterceptor,
    UpdateUserDto,
    User,
    UserBlockDto,
    UserDto,
    UserPatterns,
    UsersDto,
    UserSubscriptionDto,
} from '@app/common';
import { Sequelize } from 'sequelize-typescript';

@Controller()
export class UsersController {
    constructor(
        private readonly usersService: UsersService,
        @Inject('SEQUELIZE') private readonly sequelize: Sequelize,
    ) {}

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.createUser)
    async create(@Payload('data') data: CreateUserDto) {
        let user = await this.usersService.getUserByEmail(data.email);

        if (user) {
            throw new RpcException({
                message: 'WRONG_DATA_FOR_REGISTER',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        }

        const userData = {
            ...data,
            isVerified: false,
        };

        user = await this.usersService.create(userData);

        await this.usersService.sendVerificationEmail(user);

        return new UserDto(user);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.resendVerificationEmail)
    async resendVerificationEmail(@Payload('userId') userId: number) {
        const user = await this.usersService.getUser(userId);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        await this.usersService.sendVerificationEmail(user);

        return new UserDto(user);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getUserByEmail)
    async getUserByEmail(@Payload('email') email: string) {
        const user = await this.usersService.getUserByEmail(email);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        return user;
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getUserById)
    async getUserById(@Payload('userId') userId: number) {
        const user = await this.usersService.getUser(userId, ['withAvatar']);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        return new UserDto(user);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getUserProfileById)
    async getUserProfile(@Payload('userId') userId: number) {
        const scopes = ['withAvatar', 'withSubsCounters'];

        const user = await this.usersService.getUser(userId, scopes);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        return new UserDto(user);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.verifyToken)
    async verifyToken(@Payload() data: { token: string; userId: number }) {
        const user = await this.usersService.getUser(data.userId);

        if (!user) {
            throw new RpcException({
                message: 'USER_NOT_FOUND',
                statusCode: HttpStatus.NOT_FOUND,
                isRpcError: true,
            });
        }

        if (user.isVerified) {
            throw new RpcException({
                message: 'USER_ALREADY_VERIFIED',
                statusCode: HttpStatus.BAD_REQUEST,
                isRpcError: true,
            });
        }

        const isVerified = await this.usersService.verifyToken(
            user,
            data.token,
        );

        await user.update({ isVerified });

        return new UserDto(user);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.updateUser)
    async updateUser(
        @Payload('userId') userId: number,
        @Payload('data') data: UpdateUserDto,
        @Payload('avatarData') avatarData: IFileData,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            let user = await this.usersService.getUser(userId, [], transaction);

            if (!user) {
                throw new RpcException({
                    message: 'USER_NOT_FOUND',
                    statusCode: HttpStatus.NOT_FOUND,
                    isRpcError: true,
                });
            }

            const userData: Record<string, any> = { ...data };

            if (avatarData) {
                userData.fileId = await this.usersService.saveAvatar(
                    user,
                    avatarData,
                );
            }

            await user.update(userData, { transaction });

            const scopes = ['withAvatar'];

            user = await this.usersService.getUser(userId, scopes, transaction);

            return new UserDto(user);
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.deleteUser)
    async deleteUser(@Payload('userId') userId: number) {
        return await this.sequelize.transaction(async (transaction) => {
            const user = await this.usersService.getUser(
                userId,
                [],
                transaction,
            );

            if (!user) {
                throw new RpcException({
                    message: 'USER_NOT_FOUND',
                    statusCode: HttpStatus.NOT_FOUND,
                    isRpcError: true,
                });
            }

            await this.usersService.cleanupExternalRelations(userId);
            await this.usersService.cleanupUserRelations(userId, transaction);

            await this.usersService.deleteFile(user.fileId);

            await user.destroy({ transaction });

            return new EmptyDto();
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getUsers)
    async getUsers(
        @Payload('userId') userId: number,
        @Payload('query') query: GetUsersDto,
    ) {
        const scopes: any = [
            { method: ['excludesId', userId] },
            { method: ['withoutBlockedUsers', userId] },
            'withAvatar',
        ];

        if (query.query) {
            scopes.push({ method: ['byQuery', query.query] });
        }

        const count = await this.usersService.count(scopes);

        let users: User[] = [];

        if (count) {
            if (query.limit || query.offset) {
                scopes.push({ method: ['byPage', query.limit, query.offset] });
            }

            if (query.orderBy || query.orderDirection) {
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });
            }

            users = await this.usersService.findAll(scopes);
        }

        return new UsersDto(count, users);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.subscribeToUser)
    async subscribeToUser(
        @Payload('userId') userId: number,
        @Payload('subscribeToUserId') subscribeToUserId: number,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            if (userId === subscribeToUserId) {
                throw new RpcException({
                    message: 'CANNOT_SUBSCRIBE_TO_YOURSELF',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            await this.usersService.validateUsers(
                userId,
                subscribeToUserId,
                transaction,
            );

            let subscription = await this.usersService.getSubscription(
                userId,
                subscribeToUserId,
                transaction,
            );

            if (subscription) {
                throw new RpcException({
                    message: 'ALREADY_SUBSCRIBED',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            subscription = await this.usersService.subscribeToUser(
                userId,
                subscribeToUserId,
                transaction,
            );

            return new UserSubscriptionDto(subscription);
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.unsubscribeFromUser)
    async unsubscribeFromUser(
        @Payload('userId') userId: number,
        @Payload('subscribeToUserId') subscribeToUserId: number,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            if (userId === subscribeToUserId) {
                throw new RpcException({
                    message: 'CANNOT_UNSUBSCRIBE_FROM_YOURSELF',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            await this.usersService.validateUsers(
                userId,
                subscribeToUserId,
                transaction,
            );

            const subscription = await this.usersService.getSubscription(
                userId,
                subscribeToUserId,
                transaction,
            );

            if (!subscription) {
                throw new RpcException({
                    message: 'SUBSCRIPTION_NOT_FOUND',
                    statusCode: HttpStatus.NOT_FOUND,
                    isRpcError: true,
                });
            }

            await subscription.destroy();

            return new EmptyDto();
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.blockUser)
    async blockUser(
        @Payload('userId') userId: number,
        @Payload('blockedUserId') blockedUserId: number,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            if (userId === blockedUserId) {
                throw new RpcException({
                    message: 'CANNOT_BLOCK_YOURSELF',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            await this.usersService.validateUsers(
                userId,
                blockedUserId,
                transaction,
            );

            let block = await this.usersService.getBlock(
                userId,
                blockedUserId,
                transaction,
            );

            if (block) {
                throw new RpcException({
                    message: 'ALREADY_BLOCKED',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            const userSubscription = await this.usersService.getSubscription(
                userId,
                blockedUserId,
                transaction,
            );

            if (userSubscription) {
                await userSubscription.destroy({ transaction });
            }

            const blockedUserSubscription =
                await this.usersService.getSubscription(
                    blockedUserId,
                    userId,
                    transaction,
                );

            if (blockedUserSubscription) {
                await blockedUserSubscription.destroy({ transaction });
            }

            block = await this.usersService.blockUser(
                userId,
                blockedUserId,
                transaction,
            );

            return new UserBlockDto(block);
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.unblockUser)
    async unblockUser(
        @Payload('userId') userId: number,
        @Payload('blockedUserId') blockedUserId: number,
    ) {
        return await this.sequelize.transaction(async (transaction) => {
            if (userId === blockedUserId) {
                throw new RpcException({
                    message: 'CANNOT_UNBLOCK_YOURSELF',
                    statusCode: HttpStatus.BAD_REQUEST,
                    isRpcError: true,
                });
            }

            await this.usersService.validateUsers(
                userId,
                blockedUserId,
                transaction,
            );

            const block = await this.usersService.getBlock(
                userId,
                blockedUserId,
                transaction,
            );

            if (!block) {
                throw new RpcException({
                    message: 'BLOCK_NOT_FOUND',
                    statusCode: HttpStatus.NOT_FOUND,
                    isRpcError: true,
                });
            }

            await block.destroy();

            return new EmptyDto();
        });
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getUserIdsForFeed)
    async getUserIdsForFeed(@Payload('userId') userId: number) {
        const scopes: any = [{ method: ['forFeed', userId] }];

        const users = await this.usersService.findAll(scopes);

        return users.map((user) => user.id);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getFollowers)
    async getFollowers(
        @Payload('userId') userId: number,
        @Payload('query') query: GetUsersDto,
    ) {
        const scopes: any = [{ method: ['followersOf', userId] }, 'withAvatar'];

        if (query?.query) scopes.push({ method: ['byQuery', query.query] });

        const count = await this.usersService.count(scopes);
        let users: User[] = [];

        if (count) {
            if (query.limit || query.offset)
                scopes.push({ method: ['byPage', query.limit, query.offset] });

            if (query.orderBy || query.orderDirection)
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });

            users = await this.usersService.findAll(scopes);
        }

        return new UsersDto(count, users);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getFollowing)
    async getFollowing(
        @Payload('userId') userId: number,
        @Payload('query') query: GetUsersDto,
    ) {
        const scopes: any = [{ method: ['followingOf', userId] }, 'withAvatar'];

        if (query?.query) scopes.push({ method: ['byQuery', query.query] });

        const count = await this.usersService.count(scopes);
        let users: User[] = [];

        if (count) {
            if (query.limit || query.offset)
                scopes.push({ method: ['byPage', query.limit, query.offset] });

            if (query.orderBy || query.orderDirection)
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });

            users = await this.usersService.findAll(scopes);
        }

        return new UsersDto(count, users);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getBlockedByMe)
    async getBlockedByMe(
        @Payload('userId') userId: number,
        @Payload('query') query: GetUsersDto,
    ) {
        const scopes: any = [{ method: ['blockedByMe', userId] }, 'withAvatar'];

        if (query?.query) scopes.push({ method: ['byQuery', query.query] });

        const count = await this.usersService.count(scopes);
        let users: User[] = [];

        if (count) {
            if (query.limit || query.offset)
                scopes.push({ method: ['byPage', query.limit, query.offset] });

            if (query.orderBy || query.orderDirection)
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });

            users = await this.usersService.findAll(scopes);
        }

        return new UsersDto(count, users);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(UserPatterns.getBlockedMe)
    async getBlockedMe(
        @Payload('userId') userId: number,
        @Payload('query') query: GetUsersDto,
    ) {
        const scopes: any = [{ method: ['blockedMe', userId] }, 'withAvatar'];

        if (query?.query) scopes.push({ method: ['byQuery', query.query] });

        const count = await this.usersService.count(scopes);
        let users: User[] = [];

        if (count) {
            if (query.limit || query.offset)
                scopes.push({ method: ['byPage', query.limit, query.offset] });

            if (query.orderBy || query.orderDirection)
                scopes.push({
                    method: ['orderBy', query.orderBy, query.orderDirection],
                });

            users = await this.usersService.findAll(scopes);
        }

        return new UsersDto(count, users);
    }
}
