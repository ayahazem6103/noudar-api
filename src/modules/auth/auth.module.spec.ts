import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthModule } from './auth.module.js';

// Stands in for the global modules that AppModule provides in the real app.
@Global()
@Module({
  providers: [
    { provide: PrismaService, useValue: {} },
    {
      provide: ConfigService,
      useValue: {
        get: vi.fn(),
        getOrThrow: vi.fn((key: string) => `test-${key}`),
      },
    },
  ],
  exports: [PrismaService, ConfigService],
})
class FakeGlobalsModule {}

describe('AuthModule', () => {
  let app: TestingModule;

  beforeEach(async () => {
    app = await Test.createTestingModule({
      imports: [FakeGlobalsModule, AuthModule],
    }).compile();
  });

  it('should be defined', () => {
    expect(app.get(AuthModule)).toBeDefined();
  });
});
