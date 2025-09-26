// src/project/project.controller.ts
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
  Req,
  BadRequestException,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { Request } from 'express'; // Import Request type for req.user

interface RequestWithUser extends Request {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

@UseGuards(JwtAuthGuard, RolesGuard) // All project routes require authentication and role check
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @Roles(UserRole.ADMIN) // Only ADMINs can create projects
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @Req() req: RequestWithUser,
  ) {
    return this.projectService.create(createProjectDto, req.user.userId);
  }

  @Get()
  async findAll(@Req() req: RequestWithUser) {
    // Both Admins and Collaborators can list projects, but logic in service filters for collaborators
    return this.projectService.findAll(req.user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    // Both Admins and Collaborators can view projects, service handles access
    return this.projectService.findOne(id, req.user);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @Req() req: RequestWithUser,
  ) {
    // Both Admins and Collaborators can update, service handles access and role-specific permissions
    return this.projectService.update(id, updateProjectDto, req.user);
  }

  @Post(':id/save-latest') // Specific endpoint for saving GrapesJS content to the 'latest' state
  @HttpCode(HttpStatus.OK)
  async saveLatest(
    @Param('id') id: string,
    @Body('contentJson') contentJson: string,
    @Body('contentHtml') contentHtml: string,
    @Body('contentCss') contentCss: string,
    @Req() req: RequestWithUser,
  ) {
    if (
      contentJson === undefined ||
      contentHtml === undefined ||
      contentCss === undefined
    ) {
      throw new BadRequestException(
        'contentJson, contentHtml, and contentCss are required.',
      );
    }
    return this.projectService.saveLatest(
      id,
      contentJson,
      contentHtml,
      contentCss,
      req.user,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN) // Only ADMINs can delete projects
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.projectService.remove(id, req.user);
  }
}
