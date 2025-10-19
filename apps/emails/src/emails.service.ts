import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailsService {
    constructor(private readonly configService: ConfigService) {}

    getVerificationEmailText(token: string): string {
        return `To verify your account, follow the link: ${this.configService.get('FRONTEND_URL')}verify/?token=${token}
        
Be careful, the link is valid for 15 minutes.`;
    }
}
