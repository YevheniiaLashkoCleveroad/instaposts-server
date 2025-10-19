import { User } from '@app/common';

export const modelProviders = [
    {
        provide: 'USER_MODEL',
        useValue: User,
    },
];
