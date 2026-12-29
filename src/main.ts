import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';


async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.setGlobalPrefix('/api/v1')

  // set global validation pipeline
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  )

  // Enable cors
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''));

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept']

  })


  // Enable Swagger Documentation for API
  const config = new DocumentBuilder()
    .setTitle('Noudar API')
    .setDescription('API for Noudar, a luxury jewelry e-commerce platform built with NestJS, TypeScript, and PostgreSQL.') 
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Enter Access Token',
      in: 'header'
    }, 
    'JWT-Auth'
    )  
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT-Refresh',
      description: 'Enter Refresh Token',
      in: 'header'
    }, 
    'JWT-Refresh'
    )  
    // .addTag('auth')     
    .build();

  const document = SwaggerModule.createDocument(app, config)

  SwaggerModule.setup(
    'api/docs', app, document,{
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',

      }
    }
  )
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap().catch(
  (error) => {
    Logger.error('Server Starting Error ', error);
  process.exit(1);
 }
)
