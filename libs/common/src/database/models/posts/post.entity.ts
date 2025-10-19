import {
    Table,
    Column,
    Model,
    Scopes,
    DataType,
    ForeignKey,
    BelongsTo,
    HasMany,
} from 'sequelize-typescript';
import { File } from '@app/common/database/models/files/file.entity';
import { User, Comment } from '@app/common';
import sequelize, { Op } from 'sequelize';

@Scopes(() => ({
    byPage: (limit: number = 10, offset: number = 0) => ({
        limit,
        offset,
    }),
    orderBy: (
        field: keyof Post | 'createdAt' = 'createdAt',
        direction: 'ASC' | 'DESC' = 'DESC',
    ) => ({
        order: [
            [field, direction],
            ['id', direction],
        ],
    }),
    withFile: {
        include: [{ model: File, as: 'file' }],
    },
    withAuthor: {
        include: [{ model: User.scope(['withAvatar']), as: 'author' }],
    },
    byUserIds: (userIds: number[]) => ({
        where: {
            userId: { [Op.in]: userIds },
        },
    }),
    withCommentsCount: (opts?: {
        withFile?: boolean;
        withAuthor?: boolean;
        withAuthorAvatar?: boolean;
    }) => {
        const group: string[] = ['Post.id'];

        if (opts?.withFile) group.push('file.id');
        if (opts?.withAuthor) group.push('author.id');
        if (opts?.withAuthorAvatar) group.push('author->avatar.id');

        return {
            attributes: {
                include: [
                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.fn(
                                'DISTINCT',
                                sequelize.col('comments.id'),
                            ),
                        ),
                        'commentsCount',
                    ],
                ],
            },
            include: [
                {
                    association: Post.associations.comments,
                    attributes: [],
                    required: false,
                    duplicating: false,
                },
            ],
            group,
            subQuery: false,
        };
    },
}))
@Table({
    tableName: 'posts',
    timestamps: true,
    underscored: false,
})
export class Post extends Model {
    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare description?: string;

    @ForeignKey(() => File)
    @Column({ type: DataType.INTEGER, allowNull: true })
    declare fileId: number;

    @BelongsTo(() => File, { as: 'file' })
    file: File;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: true })
    declare userId: number;

    @BelongsTo(() => User, { as: 'author' })
    author: User;

    @HasMany(() => Comment, { as: 'comments', foreignKey: 'postId' })
    comments: Comment[];
}
