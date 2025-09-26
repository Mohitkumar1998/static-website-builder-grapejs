// src/export/export.module.ts
import { Module } from '@nestjs/common';
import { ExportService } from './export.service';
import { ExportController } from './export.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule, // For JwtAuthGuard
  ],
  controllers: [ExportController],
  providers: [ExportService],
})
export class ExportModule {}
