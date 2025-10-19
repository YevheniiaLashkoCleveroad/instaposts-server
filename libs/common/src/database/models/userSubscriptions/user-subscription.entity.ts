import {
    Table,
    Column,
    Model,
    Scopes,
    DataType,
    ForeignKey,
    BelongsTo,
} from 'sequelize-typescript';
import { OrderDirections, User, UserOrderFields } from '@app/common';

@Scopes(() => ({
    byPage: (limit: number = 10, offset: number = 0) => ({
        limit,
        offset,
    }),
    orderBy: (
        field = UserOrderFields.createdAt,
        direction = OrderDirections.desc,
    ) => ({
        order: [[field, direction]],
    }),
    byUserId: (userId: number) => ({
        where: {
            userId,
        },
    }),
    bySubscribedToUserId: (subscribedToUserId: number) => ({
        where: {
            subscribedToUserId,
        },
    }),
    withUser: {
        include: [{ model: User, as: 'user' }],
    },
    withSubscribedToUser: {
        include: [{ model: User, as: 'subscribedToUser' }],
    },
}))
@Table({
    tableName: 'userSubscriptions',
    timestamps: true,
    underscored: false,
})
export class UserSubscription extends Model {
    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare userId: number;

    @BelongsTo(() => User, { as: 'user' })
    user: User;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare subscribedToUserId: number;

    @BelongsTo(() => User, { as: 'subscribedToUser' })
    subscribedToUser: User;
}
