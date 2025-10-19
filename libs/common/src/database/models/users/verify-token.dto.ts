import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyTokenDto {
    @ApiProperty({ type: () => String, required: true })
    @IsNotEmpty({ message: 'TOKEN_REQUIRED' })
    readonly token: string;
}
