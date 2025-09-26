// src/user/user.module.ts
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module'; // Import AuthModule for JwtAuthGuard and PassportModule

@Module({
  imports: [
    PrismaModule, // For PrismaService
    AuthModule, // Provides JwtAuthGuard and JwtModule, needed for authentication and roles
  ],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
