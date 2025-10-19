import { Module } from '@nestjs/common';
import { sequelizeProvider } from './sequelize.provider';
import { User } from '@app/common/database/models/users/user.entity';
import { File } from '@app/common/database/models/files/file.entity';
import { Post } from '@app/common/database/models/posts/post.entity';
import { Comment } from '@app/common/database/models/comments/comment.entity';
import { UserBlock } from '@app/common/database/models/userBlocks/user-block.entity';
import { UserSubscription } from '@app/common/database/models/userSubscriptions/user-subscription.entity';

@Module({
    providers: [
        sequelizeProvider([
            User,
            File,
            Post,
            Comment,
            UserBlock,
            UserSubscription,
        ]),
    ],
    exports: ['SEQUELIZE'],
})
export class SequelizeModule {}
