import { Global, Module } from '@nestjs/common';
import { PrismaSeed } from './prisma.seed.service.js';
import { PrismaService } from './prisma.service.js';

@Global()
@Module({
  providers: [PrismaService, PrismaSeed],
  exports: [PrismaService, PrismaSeed]
})
export class PrismaModule {}
