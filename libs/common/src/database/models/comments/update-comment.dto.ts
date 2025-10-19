import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdateCommentDto {
    @ApiProperty({ type: () => String, required: true })
    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    readonly content: string;
}
