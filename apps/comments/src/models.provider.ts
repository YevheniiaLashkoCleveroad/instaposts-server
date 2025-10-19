import { Comment } from '@app/common';

export const modelProviders = [
    {
        provide: 'COMMENT_MODEL',
        useValue: Comment,
    },
];
