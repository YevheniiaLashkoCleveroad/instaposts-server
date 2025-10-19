import { User } from '@app/common/database/models/users/user.entity';
import { UserBlock, UserSubscription } from '@app/common';

export const modelProviders = [
    {
        provide: 'USER_MODEL',
        useValue: User,
    },
    {
        provide: 'USER_BLOCK_MODEL',
        useValue: UserBlock,
    },
    {
        provide: 'USER_SUBSCRIPTION_MODEL',
        useValue: UserSubscription,
    },
];
