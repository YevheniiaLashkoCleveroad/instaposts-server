import {
    CanActivate,
    ExecutionContext,
    Inject,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { IS_PUBLIC_KEY, SessionPatterns, Translator } from '@app/common';
import { SERVICE_NAMES } from '../resources/services/constants.resource';

@Injectable()
export class SessionAuthGuard implements CanActivate {
    constructor(
        @Inject(SERVICE_NAMES.sessions)
        private readonly sessionsClient: ClientProxy,
        private readonly reflector: Reflector,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(
            IS_PUBLIC_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (isPublic) return true;

        const req = context.switchToHttp().getRequest();
        const authHeader = req.headers['authorization'];

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedException(
                Translator.translate('TOKEN_REQUIRED'),
            );
        }

        const token = authHeader.split(' ')[1];

        try {
            const session = await firstValueFrom(
                this.sessionsClient.send(
                    SessionPatterns.validateSession,
                    token,
                ),
            );

            if (!session)
                throw new UnauthorizedException(
                    Translator.translate('INVALID_TOKEN'),
                );

            req.userId = session.data.userId;
            return true;
        } catch (e) {
            throw new UnauthorizedException(
                Translator.translate('INVALID_TOKEN'),
            );
        }
    }
}
