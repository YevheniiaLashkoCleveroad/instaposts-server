import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsNotEmpty,
    IsNumber,
    IsString,
    Min,
    MinLength,
} from 'class-validator';

export class CreateCommentDto {
    @ApiProperty({ type: () => String, required: true })
    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    readonly content: string;

    @ApiProperty({
        type: () => Number,
        required: true,
    })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    readonly postId: number;
}
