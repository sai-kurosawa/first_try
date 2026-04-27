import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { Logger, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import * as path from 'path';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  // WinstonロガーをNestJSのDIコンテナに登録
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  // Register multipart plugin for file uploads
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const multipart = require('@fastify/multipart');
  await app.register(multipart, {
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
    },
  });

  // Note: NestJS FastifyAdapter automatically handles application/x-www-form-urlencoded
  // No need to manually register @fastify/formbody

  // Register static file serving for uploaded files
  const filesDir = process.env.FILES_DIR || path.join(process.cwd(), 'files');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const fastifyStatic = require('@fastify/static');
  await app.register(fastifyStatic, {
    root: filesDir,
    prefix: '/files/',
  });

  // Enable CORS
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && !process.env.CLIENT_URL) {
    throw new Error('CLIENT_URL environment variable is required in production');
  }

  app.enableCors({
    origin: isProduction
      ? process.env.CLIENT_URL
      : (origin, callback) => {
          callback(null, true);
        },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Setup Swagger (development only)
  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('First Try')
      .setDescription('First Try API')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);
  }

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  logger.log(`Application is running on: http://localhost:${port}`);
  if (!isProduction) {
    logger.log(`Swagger documentation: http://localhost:${port}/api`);
  }
}

bootstrap();
