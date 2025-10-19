import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
    BadRequestException,
} from '@nestjs/common';
import { Observable, catchError, throwError } from 'rxjs';
import { Translator } from '@app/common/translator/translator.service';

interface RpcErrorPayload {
    message: string;
    statusCode?: number;
    isRpcError?: boolean;
}

@Injectable()
export class RpcToHttpExceptionInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        return next.handle().pipe(
            catchError((err) => {
                const error = err as RpcErrorPayload;

                if (error.isRpcError) {
                    return throwError(
                        () =>
                            new BadRequestException({
                                message: Translator.translate(error.message),
                                statusCode: error.statusCode ?? 400,
                            }),
                    );
                }

                return throwError(() => err);
            }),
        );
    }
}
