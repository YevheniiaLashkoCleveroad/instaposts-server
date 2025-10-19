import { ApiProperty } from '@nestjs/swagger';

export class CreateOrUpdatePostDto {
    @ApiProperty({ type: () => String, required: false })
    readonly description?: string;
}
