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
    byBlockedUserId: (blockedUserId: number) => ({
        where: {
            blockedUserId,
        },
    }),
    withUser: {
        include: [{ model: User, as: 'user' }],
    },
    withBlockedUser: {
        include: [{ model: User, as: 'blockedUser' }],
    },
}))
@Table({
    tableName: 'userBlocks',
    timestamps: true,
    underscored: false,
})
export class UserBlock extends Model {
    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare userId: number;

    @BelongsTo(() => User, { as: 'user' })
    user: User;

    @ForeignKey(() => User)
    @Column({ type: DataType.INTEGER, allowNull: false })
    declare blockedUserId: number;

    @BelongsTo(() => User, { as: 'blockedUser' })
    blockedUser: User;
}
