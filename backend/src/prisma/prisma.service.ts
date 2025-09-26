// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super();
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    // This hook is reliably called by NestJS on application shutdown.
    // It ensures Prisma disconnects gracefully.
    await this.$disconnect();
  }

  // Removed enableShutdownHooks method entirely
  // OnModuleDestroy is sufficient for graceful shutdown in NestJS.
}
