import { Post } from '@app/common';

export const modelProviders = [
    {
        provide: 'POST_MODEL',
        useValue: Post,
    },
];
