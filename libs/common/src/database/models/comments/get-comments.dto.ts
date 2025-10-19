import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';
import { PaginationDto } from '@app/common/base/pagination.dto';
import { OrderDirections } from '@app/common/resources/base/order-direction.resource';
import { CommentOrderFields } from '@app/common/resources/comments/order-fields.resouce';
import { Type } from 'class-transformer';

export class GetCommentsDto extends PaginationDto {
    @ApiProperty({
        type: () => String,
        required: false,
        enum: CommentOrderFields,
        default: CommentOrderFields.createdAt,
    })
    @IsOptional()
    readonly orderBy?: CommentOrderFields;

    @ApiProperty({
        type: () => String,
        required: false,
        enum: OrderDirections,
        default: OrderDirections.desc,
    })
    @IsOptional()
    readonly orderDirection?: OrderDirections;

    @ApiProperty({
        type: () => Number,
        required: true,
    })
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    readonly postId: number;
}
