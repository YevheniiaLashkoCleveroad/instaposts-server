import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { PaginationDto } from '@app/common/base/pagination.dto';
import { OrderDirections } from '@app/common/resources/base/order-direction.resource';
import { UserOrderFields } from '@app/common/resources/users/order-fields.resource';

export class GetUsersDto extends PaginationDto {
    @ApiProperty({ type: () => String, required: false })
    @IsOptional()
    readonly query?: string;

    @ApiProperty({
        type: () => String,
        required: false,
        enum: UserOrderFields,
        default: UserOrderFields.username,
    })
    @IsOptional()
    readonly orderBy?: UserOrderFields;

    @ApiProperty({
        type: () => String,
        required: false,
        enum: OrderDirections,
        default: OrderDirections.asc,
    })
    @IsOptional()
    readonly orderDirection?: OrderDirections;
}
