import { Inject, Injectable, Logger } from '@nestjs/common';
import {
    ObjectKeyComposer,
    SERVICE_NAMES,
    SessionDto,
    User,
    UserPatterns,
    UserSessionDto,
} from '@app/common';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import Redis from 'ioredis';
import { RedisService } from '@liaoliaots/nestjs-redis';
import { DateTime } from 'luxon';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class SessionsService {
    private readonly logger = new Logger(SessionsService.name);
    private readonly redisClient: Redis;

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly redisService: RedisService,
        @Inject(SERVICE_NAMES.users) private usersClient: ClientProxy,
    ) {
        this.redisClient = redisService.getOrThrow();
    }

    async create(userId: number): Promise<SessionDto> {
        const uniqueKey = uuidv4();

        this.logger.log(`Creating session ${uniqueKey}`);

        const tokenParams: UserSessionDto = {
            userId,
            sessionId: uniqueKey,
        };

        const lifeTime = this.configService.get('JWT_EXPIRES_IN');

        const accessToken = this.jwtService.sign(
            {
                data: tokenParams,
            },
            {
                secret: this.configService.get('JWT_SECRET'),
            },
        );

        await this.addTokenToSessionList(userId, accessToken);
        await this.redisClient.set(
            accessToken,
            JSON.stringify(tokenParams),
            'PX',
            lifeTime,
        );

        const refreshToken = this.jwtService.sign(
            {
                data: {
                    ...tokenParams,
                    tokenType: 'refresh',
                    accessToken: accessToken,
                },
            },
            {
                secret: this.configService.get('JWT_SECRET'),
            },
        );

        let user = null;

        try {
            user = await lastValueFrom(
                this.usersClient.send(UserPatterns.getUserById, { userId }),
            );
        } catch (e) {
            throw new RpcException(e);
        }

        return new SessionDto(
            accessToken,
            refreshToken,
            DateTime.utc().plus({ milliseconds: lifeTime }).valueOf(),
            user,
        );
    }

    addTokenToSessionList(
        userId: number,
        accessToken: string,
    ): Promise<number> {
        return this.redisClient.lpush(
            this.getSessionAppendix(userId),
            accessToken,
        );
    }

    getSessionAppendix(userId: number): string {
        return ObjectKeyComposer.createKey('user_session', userId);
    }

    deleteTokenFromSessionList(
        userId: number,
        accessToken: string,
    ): Promise<number> {
        return this.redisClient.lrem(
            this.getSessionAppendix(userId),
            0,
            accessToken,
        );
    }

    async destroy(userId: number, accessToken: string): Promise<void> {
        await this.deleteTokenFromSessionList(userId, accessToken);
        await this.redisClient.del(accessToken);
    }

    async getExistingAccessTokens(sessionKey: string): Promise<string[]> {
        return this.redisClient.lrange(sessionKey, 0, -1);
    }

    async verifyToken(token: string): Promise<any | null> {
        try {
            const payload = this.jwtService.verify(token, {
                secret: this.configService.get('JWT_SECRET'),
            });

            const exists = await this.redisClient.exists(token);
            if (!exists) return null;

            return payload;
        } catch (error) {
            return null;
        }
    }

    async getUserByEmail(email: string): Promise<User> {
        try {
            return await lastValueFrom(
                this.usersClient.send(UserPatterns.getUserByEmail, { email }),
            );
        } catch (error) {
            throw new RpcException(error);
        }
    }
}
