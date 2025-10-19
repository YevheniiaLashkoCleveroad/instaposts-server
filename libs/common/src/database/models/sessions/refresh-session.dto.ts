import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { Translator } from '@app/common/translator/translator.service';

export class RefreshSessionDto {
    @ApiProperty({ type: () => String, required: true })
    @IsNotEmpty({ message: Translator.translate('TOKEN_REQUIRED') })
    readonly refreshToken: string;
}
