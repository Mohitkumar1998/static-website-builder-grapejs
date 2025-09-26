// src/project/project.module.ts
import { Module } from '@nestjs/common';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module'; // Needed for guards and decorators

@Module({
  imports: [
    PrismaModule,
    AuthModule, // Provides JwtAuthGuard and JwtModule, needed for authentication and roles
  ],
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}
