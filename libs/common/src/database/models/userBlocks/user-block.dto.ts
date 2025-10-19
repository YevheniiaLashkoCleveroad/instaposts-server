import { ApiProperty } from '@nestjs/swagger';

export class UserBlockDto {
    constructor(data: any) {
        this.id = data.id;
        this.userId = data.userId;
        this.blockedUserId = data.blockedUserId;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    @ApiProperty({ type: () => Number, required: true })
    readonly id: number;

    @ApiProperty({ type: () => Number, required: true })
    readonly userId: number;

    @ApiProperty({ type: () => Number, required: true })
    readonly blockedUserId: number;

    @ApiProperty({ type: () => String, required: true })
    readonly createdAt: string;

    @ApiProperty({ type: () => String, required: true })
    readonly updatedAt: string;
}
