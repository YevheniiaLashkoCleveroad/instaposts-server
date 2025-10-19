import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class UpdateUserDto {
    @ApiProperty({ type: () => String, required: false })
    @IsOptional()
    readonly username?: string;

    @ApiProperty({ type: () => String, required: false })
    @IsOptional()
    readonly bio?: string;

    @ApiProperty({ type: () => String, required: false })
    @IsOptional()
    readonly password?: string;
}
