import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { Translator } from '@app/common/translator/translator.service';

export class CreateUserDto {
    @ApiProperty({ type: () => String, required: true })
    @IsNotEmpty({ message: Translator.translate('USERNAME_REQUIRED') })
    readonly username: string;

    @ApiProperty({ type: () => String, required: true })
    @IsNotEmpty({ message: Translator.translate('EMAIL_REQUIRED') })
    readonly email: string;

    @ApiProperty({ type: () => String, required: true })
    @IsNotEmpty({ message: Translator.translate('PASSWORD_REQUIRED') })
    readonly password: string;
}
