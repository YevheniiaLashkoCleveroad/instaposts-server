import { Controller, HttpStatus, UseInterceptors } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import {
    EmptyDto,
    LoginUserDto,
    PasswordHelper,
    RefreshSessionDto,
    RmqAckInterceptor,
    SessionPatterns,
} from '@app/common';
import {
    Ctx,
    MessagePattern,
    Payload,
    RmqContext,
    RpcException,
} from '@nestjs/microservices';

@Controller()
export class SessionsController {
    constructor(private readonly sessionsService: SessionsService) {}

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(SessionPatterns.createSession)
    async create(@Payload('data') data: LoginUserDto) {
        const user = await this.sessionsService.getUserByEmail(data.email);

        if (!user) {
            throw new RpcException({
                message: 'WRONG_CREDENTIALS',
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                isRpcError: true,
            });
        }

        if (
            !PasswordHelper.compare(
                `${data.password}${user.salt}`,
                user.password,
            )
        ) {
            throw new RpcException({
                message: 'WRONG_CREDENTIALS',
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                isRpcError: true,
            });
        }

        return await this.sessionsService.create(user.id);
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(SessionPatterns.validateSession)
    async validate(
        @Payload() token: string,
        @Ctx() context: RmqContext,
    ): Promise<any> {
        try {
            const payload = await this.sessionsService.verifyToken(token);

            if (!payload) {
                throw new RpcException({
                    message: 'INVALID_TOKEN',
                    statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    isRpcError: true,
                });
            }

            return payload;
        } catch (e) {
            throw new RpcException({
                message: 'INVALID_TOKEN',
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                isRpcError: true,
            });
        }
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(SessionPatterns.refreshSession)
    async refresh(@Payload('data') data: RefreshSessionDto) {
        try {
            const sessionParams = await this.sessionsService.verifyToken(
                data.refreshToken,
            );

            if (!sessionParams) {
                throw new RpcException({
                    message: 'INVALID_TOKEN',
                    statusCode: HttpStatus.UNAUTHORIZED,
                    isRpcError: true,
                });
            }

            const sessionKey = this.sessionsService.getSessionAppendix(
                sessionParams.data.userId,
            );

            const existAccessTokens =
                await this.sessionsService.getExistingAccessTokens(sessionKey);

            if (
                !existAccessTokens.find(
                    (token) => token === sessionParams.data.accessToken,
                )
            ) {
                throw new RpcException({
                    message: 'INVALID_REFRESH_TOKEN',
                    statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                    isRpcError: true,
                });
            }

            await this.sessionsService.destroy(
                sessionParams.data.userId,
                sessionParams.data.accessToken,
            );

            return this.sessionsService.create(sessionParams.data.userId);
        } catch (e) {
            throw new RpcException({
                message: 'INVALID_REFRESH_TOKEN',
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                isRpcError: true,
            });
        }
    }

    @UseInterceptors(RmqAckInterceptor)
    @MessagePattern(SessionPatterns.deleteSession)
    async delete(@Payload() accessToken: string) {
        try {
            const payload = await this.sessionsService.verifyToken(accessToken);

            await this.sessionsService.destroy(
                payload.data.userId,
                accessToken,
            );

            return new EmptyDto();
        } catch (e) {
            throw new RpcException({
                message: 'INVALID_TOKEN',
                statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
                isRpcError: true,
            });
        }
    }
}
