import { ApiProperty } from '@nestjs/swagger';
import { PostDto } from '@app/common/database/models/posts/post.dto';

export class PostsDto {
    constructor(count: number, data: any[]) {
        this.count = count;

        this.data = data.map((post) => new PostDto(post));
    }

    @ApiProperty({ type: () => Number, required: true })
    count: number;

    @ApiProperty({ type: () => [PostDto], required: true })
    data: PostDto[];
}
