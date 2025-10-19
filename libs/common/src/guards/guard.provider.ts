import { APP_GUARD } from '@nestjs/core';
import { SessionAuthGuard } from '@app/common/guards/session-auth.guard';

export const guardProviders = [
    {
        provide: APP_GUARD,
        useClass: SessionAuthGuard,
    },
];
