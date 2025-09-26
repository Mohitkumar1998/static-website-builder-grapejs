// src/version/version.module.ts
import { Module } from '@nestjs/common';
import { VersionService } from './version.service';
import { VersionController } from './version.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule, // Provides JwtAuthGuard and JwtModule, needed for authentication and roles
  ],
  controllers: [VersionController],
  providers: [VersionService],
})
export class VersionModule {}
