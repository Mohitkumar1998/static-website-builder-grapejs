// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { jwtConstants } from './dto/jwt.constants';
import { JwtStrategy } from './dto/jwt.strategy';
import { PrismaModule } from 'src/prisma/prisma.module'; // PrismaModule is global, but good practice to list dependencies

@Module({
  imports: [
    PrismaModule, // We need PrismaService here
    PassportModule,
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions: { expiresIn: jwtConstants.expiresIn },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy], // Register Auth Service and JWT Strategy
  exports: [AuthService, JwtModule], // Export AuthService and JwtModule if other modules need to create/verify tokens
})
export class AuthModule {}
