import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from '@app/common';

export class CommentDto {
    constructor(data: any) {
        this.id = data.id;
        this.content = data.content;
        this.author = new UserDto(data.get('author'));
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    @ApiProperty({ type: () => String, required: true })
    readonly id: string;

    @ApiProperty({ type: () => String, required: true })
    readonly content: string;

    @ApiProperty({ type: () => UserDto, required: true })
    readonly author: UserDto;

    @ApiProperty({ type: () => String, required: true })
    readonly createdAt: string;

    @ApiProperty({ type: () => String, required: true })
    readonly updatedAt: string;
}
