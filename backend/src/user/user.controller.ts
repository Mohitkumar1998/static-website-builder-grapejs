// src/user/user.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
// import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'; // For Swagger documentation (optional)

// @ApiTags('users') // Optional: For Swagger documentation
// @ApiBearerAuth() // Optional: For Swagger documentation
@UseGuards(JwtAuthGuard, RolesGuard) // Protect all user routes, then apply role check
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Roles(UserRole.ADMIN) // Only ADMINs can create users
  async create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Roles(UserRole.ADMIN) // Only ADMINs can list all users
  async findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN) // Only ADMINs can view any user by ID
  async findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN) // Only ADMINs can update any user
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN) // Only ADMINs can delete users
  @HttpCode(HttpStatus.NO_CONTENT) // Return 204 No Content for successful deletion
  async remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
