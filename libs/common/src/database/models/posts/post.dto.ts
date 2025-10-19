import { ApiProperty } from '@nestjs/swagger';
import { FileDto, UserDto } from '@app/common';

export class PostDto {
    constructor(data: any) {
        this.id = data.id;
        this.description = data.description;
        this.file = new FileDto(data.get('file'));
        this.author = new UserDto(data.get('author'));
        this.commentsCount = data.get?.('commentsCount')
            ? +data.get?.('commentsCount')
            : undefined;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    @ApiProperty({ type: () => String, required: true })
    readonly id: string;

    @ApiProperty({ type: () => String, required: true })
    readonly description: string;

    @ApiProperty({ type: () => FileDto, required: true })
    readonly file: FileDto;

    @ApiProperty({ type: () => UserDto, required: true })
    readonly author: UserDto;

    @ApiProperty({ type: () => Number, required: false })
    readonly commentsCount?: number;

    @ApiProperty({ type: () => String, required: true })
    readonly createdAt: string;

    @ApiProperty({ type: () => String, required: true })
    readonly updatedAt: string;
}
