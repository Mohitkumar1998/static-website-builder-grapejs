// src/user/dto/update-user.dto.ts
import { PartialType } from '@nestjs/mapped-types'; // Or '@nestjs/swagger' if using swagger
import { CreateUserDto } from './create-user.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '@prisma/client';

// Use PartialType to make all fields of CreateUserDto optional
export class UpdateUserDto extends PartialType(CreateUserDto) {
  // Override role to be optional
  @IsEnum(UserRole, { message: 'Invalid user role' })
  @IsOptional()
  role?: UserRole;

  // The 'password' and 'email' fields from CreateUserDto will also be optional
}
