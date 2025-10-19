import {
    Column,
    DataType,
    HasOne,
    Model,
    Scopes,
    Table,
} from 'sequelize-typescript';
import { User } from '@app/common';

@Scopes(() => ({}))
@Table({
    tableName: 'files',
    timestamps: true,
    underscored: false,
})
export class File extends Model {
    @Column({ type: DataType.STRING, allowNull: false })
    declare storedName: string;

    @Column({ type: DataType.STRING, allowNull: false })
    declare originalName: string;

    @Column({ type: DataType.STRING, allowNull: true })
    declare mimeType: string;

    @Column({ type: DataType.INTEGER, allowNull: true })
    declare size: number;

    @Column({ type: DataType.TEXT, allowNull: true })
    declare url: string;

    @HasOne(() => User)
    user: User;
}
