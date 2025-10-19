import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from '@app/common/database/models/users/user.dto';

export class SessionDto {
    constructor(
        accessToken: string,
        refreshToken: string,
        expiresAt: number,
        user: UserDto | null,
    ) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.expiresAt = expiresAt;
        this.user = user;
    }

    @ApiProperty({ type: () => String, required: true })
    readonly accessToken: string;

    @ApiProperty({ type: () => String, required: true })
    readonly refreshToken: string;

    @ApiProperty({ type: () => Number, required: true })
    readonly expiresAt: number;

    @ApiProperty({ type: () => UserDto, required: true })
    readonly user: UserDto | null;
}
