import { ApiProperty } from '@nestjs/swagger';
import { FileDto } from '@app/common/database/models/files/file.dto';

export class UserDto {
    constructor(data: any) {
        this.id = data.id;
        this.username = data.username;
        this.bio = data.bio;
        this.email = data.email;
        this.isVerified = data.isVerified;
        this.avatar = data.get?.('avatar')
            ? new FileDto(data.get('avatar'))
            : undefined;
        this.subscribersCount = data.get?.('subscribersCount')
            ? +data.get?.('subscribersCount')
            : undefined;
        this.subscriptionsCount = data.get?.('subscriptionsCount')
            ? +data.get?.('subscriptionsCount')
            : undefined;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    @ApiProperty({ type: () => Number, required: true })
    readonly id: number;

    @ApiProperty({ type: () => String, required: true })
    readonly username: string;

    @ApiProperty({ type: () => String, required: true })
    readonly email: string;

    @ApiProperty({ type: () => Boolean, required: true })
    readonly isVerified: boolean;

    @ApiProperty({ type: () => String, required: false })
    readonly bio: string;

    @ApiProperty({ type: () => FileDto, required: false })
    readonly avatar?: FileDto;

    @ApiProperty({ type: () => Number, required: false })
    readonly subscribersCount?: number;

    @ApiProperty({ type: () => Number, required: false })
    readonly subscriptionsCount?: number;

    @ApiProperty({ type: () => String, required: true })
    readonly createdAt: string;

    @ApiProperty({ type: () => String, required: true })
    readonly updatedAt: string;
}
