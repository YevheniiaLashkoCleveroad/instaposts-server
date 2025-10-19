import { ApiProperty } from '@nestjs/swagger';

export class VerificationEmailDto {
    constructor(data: any) {
        this.to = data.to;
        this.token = data.token;
    }

    @ApiProperty({ type: () => String, required: true })
    readonly to: string;

    @ApiProperty({ type: () => String, required: true })
    readonly token: string;
}
