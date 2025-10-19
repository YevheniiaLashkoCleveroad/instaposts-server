import {
    Table,
    Column,
    Model,
    Scopes,
    DataType,
    ForeignKey,
    BelongsTo,
} from 'sequelize-typescript';
import { OrderDirections, Post, PostOrderFields, User } from '@app/common';

@Scopes(() => ({
    byPage: (limit: number = 10, offset: number = 0) => ({
        limit,
        offset,
    }),
    orderBy: (
        field = PostOrderFields.createdAt,
        direction = OrderDirections.desc,
    ) => ({
        order: [[field, direction]],
    }),
    withAuthor: {
        include: [{ model: User.scope('withAvatar'), as: 'author' }],
    },
    withPost: {
        include: [{ model: Post, as: 'post' }],
    },
    byPostId: (postId: number) => ({
        where: {
            postId,
        },
    }),
}))
@Table({
    tableName: 'comments',
    timestamps: true,
    underscored: false,
})
export class Comment extends Model {
    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare content: string;

    @ForeignKey(() => Post)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare postId: number;

    @BelongsTo(() => Post, { as: 'post' })
    post: Post;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: true })
    declare authorId: number;

    @BelongsTo(() => User, { as: 'author' })
    author: User;
}
