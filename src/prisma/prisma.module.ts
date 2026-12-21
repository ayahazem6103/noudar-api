import { Global, Module } from '@nestjs/common';
import { PrismaSeeder } from './prisma.seed.service.js';
import { PrismaService } from './prisma.service.js';

@Global()
@Module({
  providers: [PrismaService, PrismaSeeder],
  exports: [PrismaService, PrismaSeeder]
})
export class PrismaModule {}
