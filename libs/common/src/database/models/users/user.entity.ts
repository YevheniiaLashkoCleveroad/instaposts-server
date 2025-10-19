import {
    Table,
    Column,
    Model,
    Scopes,
    DataType,
    BeforeCreate,
    BeforeUpdate,
    ForeignKey,
    BelongsTo,
    HasMany,
} from 'sequelize-typescript';
import sequelize, { Op } from 'sequelize';
import { PasswordHelper } from '@app/common/helpers/password.helper';
import { File } from '@app/common/database/models/files/file.entity';
import { OrderDirections } from '@app/common/resources/base/order-direction.resource';
import { UserOrderFields } from '@app/common/resources/users/order-fields.resource';
import { Post } from '@app/common/database/models/posts/post.entity';
import { UserSubscription } from '@app/common/database/models/userSubscriptions/user-subscription.entity';
import { UserBlock } from '@app/common/database/models/userBlocks/user-block.entity';

@Scopes(() => ({
    excludesId: (id: number) => ({
        where: { id: { [Op.ne]: id } },
    }),

    byPage: (limit: number = 10, offset: number = 0) => ({
        limit,
        offset,
    }),

    byQuery: (query: string) => ({
        where: {
            username: { [Op.like]: `%${query}%` },
        },
    }),

    orderBy: (
        field = UserOrderFields.username,
        direction = OrderDirections.asc,
    ) => ({
        order: [[field, direction]],
    }),
    withAvatar: {
        include: [{ model: File, as: 'avatar' }],
    },
    withSubsCounters: {
        attributes: {
            include: [
                [
                    sequelize.literal('COUNT(DISTINCT "subscriptions"."id")'),
                    'subscriptionsCount',
                ],
                [
                    sequelize.literal('COUNT(DISTINCT "subscribers"."id")'),
                    'subscribersCount',
                ],
            ],
        },
        include: [
            {
                model: UserSubscription,
                as: 'subscriptions',
                attributes: [],
                required: false,
                duplicating: false,
            },
            {
                model: UserSubscription,
                as: 'subscribers',
                attributes: [],
                required: false,
                duplicating: false,
            },
        ],
        group: ['User.id', 'avatar.id'],
        subQuery: false,
    },

    forFeed: (me: number) => ({
        include: [
            {
                association: User.associations.subscribers,
                attributes: [],
                required: false,
                where: { userId: me },
            },
            {
                association: User.associations.subscriptions,
                attributes: [],
                required: false,
                where: { subscribedToUserId: me },
            },

            {
                association: User.associations.blocksToMe,
                attributes: [],
                required: false,
                where: { userId: me },
            },
            {
                association: User.associations.blocksFromMe,
                attributes: [],
                required: false,
                where: { blockedUserId: me },
            },
        ],
        where: {
            [Op.and]: [
                {
                    [Op.or]: [
                        sequelize.where(sequelize.col('subscribers.userId'), {
                            [Op.ne]: null,
                        }),
                        sequelize.where(sequelize.col('subscriptions.userId'), {
                            [Op.ne]: null,
                        }),
                    ],
                },
                sequelize.where(sequelize.col('blocksToMe.userId'), {
                    [Op.is]: null,
                }),
                sequelize.where(sequelize.col('blocksFromMe.userId'), {
                    [Op.is]: null,
                }),
            ],
        },
        distinct: true,
        subQuery: false,
    }),

    withoutBlockedUsers: (me: number) => ({
        include: [
            {
                association: User.associations.blocksToMe,
                attributes: [],
                required: false,
                where: { userId: me },
            },
            {
                association: User.associations.blocksFromMe,
                attributes: [],
                required: false,
                where: { blockedUserId: me },
            },
        ],
        where: {
            [Op.and]: [
                sequelize.where(sequelize.col('blocksToMe.userId'), {
                    [Op.is]: null,
                }),
                sequelize.where(sequelize.col('blocksFromMe.userId'), {
                    [Op.is]: null,
                }),
            ],
        },
        distinct: true,
        subQuery: false,
    }),

    followersOf: (me: number) => ({
        include: [
            {
                association: User.associations.subscriptions,
                attributes: [],
                required: true,
                where: { subscribedToUserId: me },
                duplicating: false,
            },
        ],
        distinct: true,
        subQuery: false,
    }),

    followingOf: (me: number) => ({
        include: [
            {
                association: User.associations.subscribers,
                attributes: [],
                required: true,
                where: { userId: me },
                duplicating: false,
            },
        ],
        distinct: true,
        subQuery: false,
    }),

    blockedByMe: (me: number) => ({
        include: [
            {
                association: User.associations.blocksToMe,
                attributes: [],
                required: true,
                where: { userId: me },
                duplicating: false,
            },
        ],
        distinct: true,
        subQuery: false,
    }),

    blockedMe: (me: number) => ({
        include: [
            {
                association: User.associations.blocksFromMe,
                attributes: [],
                required: true,
                where: { blockedUserId: me },
                duplicating: false,
            },
        ],
        distinct: true,
        subQuery: false,
    }),
}))
@Table({
    tableName: 'users',
    timestamps: true,
    underscored: false,
})
export class User extends Model {
    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare username: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
    })
    declare email: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare password: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare salt: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
    })
    declare bio: string;

    @Column({
        type: DataType.BOOLEAN,
        allowNull: false,
    })
    declare isVerified: boolean;

    @BeforeCreate
    static hashPasswordBeforeCreate(model) {
        if (model.password) {
            model.salt = PasswordHelper.generateSalt();
            model.password = PasswordHelper.hash(model.password + model.salt);
        }
    }

    @BeforeUpdate
    static hashPasswordBeforeUpdate(model) {
        if (model.password && model.changed('password')) {
            model.salt = PasswordHelper.generateSalt();
            model.password = PasswordHelper.hash(model.password + model.salt);
        }
    }

    @ForeignKey(() => File)
    @Column({ type: DataType.INTEGER, allowNull: true })
    declare fileId: number;

    @BelongsTo(() => File, { as: 'avatar' })
    avatar: File;

    @HasMany(() => Post, { as: 'posts' })
    posts: Post[];

    @HasMany(() => UserSubscription, {
        as: 'subscriptions',
        foreignKey: 'userId',
    })
    subscriptions: UserSubscription[];

    @HasMany(() => UserSubscription, {
        as: 'subscribers',
        foreignKey: 'subscribedToUserId',
    })
    subscribers: UserSubscription[];

    @HasMany(() => UserBlock, { as: 'blocksFromMe', foreignKey: 'userId' })
    blocksFromMe: UserBlock[];

    @HasMany(() => UserBlock, { as: 'blocksToMe', foreignKey: 'blockedUserId' })
    blocksToMe: UserBlock[];
}
