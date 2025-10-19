import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';
import { PaginationDto } from '@app/common/base/pagination.dto';
import { OrderDirections } from '@app/common/resources/base/order-direction.resource';
import { PostOrderFields } from '@app/common';
import { Type } from 'class-transformer';

export class GetPostsDto extends PaginationDto {
    @ApiProperty({
        type: () => String,
        required: false,
        enum: PostOrderFields,
        default: PostOrderFields.createdAt,
    })
    @IsOptional()
    readonly orderBy?: PostOrderFields;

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
    readonly userId: number;

    @ApiProperty({
        type: () => Boolean,
        required: false,
    })
    @Type(() => Boolean)
    @IsOptional()
    readonly isFeed?: boolean;
}
