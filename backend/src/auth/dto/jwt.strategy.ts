// src/auth/strategy/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { jwtConstants } from './jwt.constants';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserRole } from '@prisma/client';

export interface JwtPayload {
  email: string;
  sub: string; // User ID
  role: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Ensures token expiration is handled
      secretOrKey: jwtConstants.secret, // Use the same secret for signing and verifying
    });
  }

  async validate(payload: JwtPayload) {
    // Here you can fetch the user from the database if needed,
    // to ensure the user still exists and their role is current.
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Return the validated user payload. This will be attached to the request (req.user)
    return { userId: user.id, email: user.email, role: user.role };
  }
}
