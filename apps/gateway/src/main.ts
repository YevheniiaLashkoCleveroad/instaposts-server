import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './gateway.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { RpcToHttpExceptionInterceptor } from '@app/common';
import path from 'node:path';
import * as express from 'express';

async function bootstrap() {
    const app = await NestFactory.create(GatewayModule);

    app.enableCors({
        origin: true,
        credentials: false,
    });

    const config = new DocumentBuilder()
        .setTitle('Posts API')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('swagger', app, document);

    app.useGlobalInterceptors(new RpcToHttpExceptionInterceptor());

    app.useGlobalPipes(new ValidationPipe({ transform: true }));

    app.use(
        '/uploads',
        (req, res, next) => {
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader(
                'Cache-Control',
                'public, max-age=31536000, immutable',
            );
            next();
        },
        express.static(path.resolve(process.cwd(), 'uploads'), {
            etag: true,
            immutable: true,
            maxAge: '1y',
        }),
    );

    await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}

bootstrap();
