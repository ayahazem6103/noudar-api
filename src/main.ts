import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.setGlobalPrefix('/api/v1')
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap().catch(
  (error) => {
    Logger.error('Server Starting Error ', error);
  process.exit(1);
 }
)
