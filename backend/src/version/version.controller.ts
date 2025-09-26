// src/version/version.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { VersionService } from './version.service';
import { CreateVersionDto } from './dto/create-version.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

@UseGuards(JwtAuthGuard, RolesGuard) // All version routes require authentication and role check
@Controller('projects/:projectId/versions') // Nested route for versions within a project
export class VersionController {
  constructor(private readonly versionService: VersionService) {}

  @Post()
  async create(
    @Param('projectId') projectId: string,
    @Body() createVersionDto: CreateVersionDto,
    @Req() req: RequestWithUser,
  ) {
    // Both Admins and Collaborators can create versions for projects they have access to.
    return this.versionService.create(projectId, createVersionDto, req.user);
  }

  @Get()
  async findAllByProject(
    @Param('projectId') projectId: string,
    @Req() req: RequestWithUser,
  ) {
    // Both Admins and Collaborators can view versions for projects they have access to.
    return this.versionService.findAllByProject(projectId, req.user);
  }

  @Get(':versionId')
  async findOne(
    @Param('versionId') versionId: string,
    @Req() req: RequestWithUser,
  ) {
    // Both Admins and Collaborators can view a specific version if they have project access.
    return this.versionService.findOne(versionId, req.user);
  }

  @Post(':versionId/apply') // Endpoint to restore a specific version to be the project's latest
  @HttpCode(HttpStatus.OK)
  async applyVersion(
    @Param('versionId') versionId: string,
    @Req() req: RequestWithUser,
  ) {
    // Both Admins and Collaborators can apply a version if they have project access.
    return this.versionService.applyVersionToProject(versionId, req.user);
  }

  @Delete(':versionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('versionId') versionId: string,
    @Req() req: RequestWithUser,
  ) {
    // Making version deletion ADMIN-only for safety as discussed.
    // If you need collaborators to delete, the service logic needs adjustment.
    return this.versionService.remove(versionId, req.user);
  }
}
