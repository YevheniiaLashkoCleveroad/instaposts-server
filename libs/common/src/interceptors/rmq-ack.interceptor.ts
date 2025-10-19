import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { RmqContext } from '@nestjs/microservices';
import { RmqService } from '@app/common';

@Injectable()
export class RmqAckInterceptor implements NestInterceptor {
    constructor(private readonly rmqService: RmqService) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const ctx = context.getArgByIndex<RmqContext>(1);

        return next.handle().pipe(
            tap(() => {
                this.rmqService.ack(ctx);
            }),
            catchError((err) => {
                this.rmqService.ack(ctx);
                throw err;
            }),
        );
    }
}
