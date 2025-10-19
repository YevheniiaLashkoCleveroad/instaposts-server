import { ApiProperty } from '@nestjs/swagger';

export class UserSubscriptionDto {
    constructor(data: any) {
        this.id = data.id;
        this.userId = data.userId;
        this.subscribedToUserId = data.subscribedToUserId;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    @ApiProperty({ type: () => Number, required: true })
    readonly id: number;

    @ApiProperty({ type: () => Number, required: true })
    readonly userId: number;

    @ApiProperty({ type: () => Number, required: true })
    readonly subscribedToUserId: number;

    @ApiProperty({ type: () => String, required: true })
    readonly createdAt: string;

    @ApiProperty({ type: () => String, required: true })
    readonly updatedAt: string;
}
