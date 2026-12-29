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
  const config = new DocumentBuilder()
    .setTitle('Noudar API')
    .setDescription('API for Noudar, a luxury jewelry e-commerce platform built with NestJS, TypeScript, and PostgreSQL.') 
    .addBearerAuth()  
    // .addTag('auth')     
    .build();
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('docs', app, document)
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap().catch(
  (error) => {
    Logger.error('Server Starting Error ', error);
  process.exit(1);
 }
)
