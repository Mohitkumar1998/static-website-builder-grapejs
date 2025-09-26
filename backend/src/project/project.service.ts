// src/project/project.service.ts
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project, User, UserRole } from '@prisma/client';

@Injectable()
export class ProjectService {
  constructor(private prisma: PrismaService) {}

  // Helper to include collaborators and latest version in project queries
  private readonly projectInclude = {
    collaborators: {
      select: { id: true, email: true, role: true }, // Exclude password
    },
    latestVersion: {
      select: { id: true, versionName: true, createdAt: true }, // Only show essential version info
    },
  };

  async create(
    createProjectDto: CreateProjectDto,
    adminUserId: string,
  ): Promise<Project> {
    const { collaboratorIds, ...projectData } = createProjectDto;

    // Optional: Validate if provided collaborator IDs exist
    if (collaboratorIds && collaboratorIds.length > 0) {
      const existingCollaborators = await this.prisma.user.findMany({
        where: { id: { in: collaboratorIds } },
        select: { id: true },
      });
      if (existingCollaborators.length !== collaboratorIds.length) {
        throw new BadRequestException(
          'One or more collaborator IDs are invalid.',
        );
      }
    }

    // Create the project, connecting collaborators if provided
    const project = await this.prisma.project.create({
      data: {
        name: projectData.name,
        description: projectData.description,
        contentJson: projectData.contentJson,
        contentHtml: projectData.contentHtml,
        contentCss: projectData.contentCss,
        collaborators: {
          connect: collaboratorIds?.map((id) => ({ id })),
        },
      },
      include: this.projectInclude,
    });

    // Optionally create an initial version for the project (e.g., "Initial Draft")
    const initialVersion = await this.prisma.version.create({
      data: {
        projectId: project.id,
        versionName: 'Initial Draft',
        contentJson: project.contentJson,
        contentHtml: project.contentHtml,
        contentCss: project.contentCss,
      },
    });

    // Update the project to point to this initial version as its latest
    return this.prisma.project.update({
      where: { id: project.id },
      data: {
        latestVersionId: initialVersion.id,
      },
      include: this.projectInclude,
    });
  }

  // Admin: find all projects. Collaborator: find only assigned projects
  async findAll(user: { userId: string; role: UserRole }): Promise<Project[]> {
    if (user.role === UserRole.ADMIN) {
      return this.prisma.project.findMany({ include: this.projectInclude });
    } else {
      return this.prisma.project.findMany({
        where: {
          collaborators: {
            some: { id: user.userId },
          },
        },
        include: this.projectInclude,
      });
    }
  }

  async findOne(
    id: string,
    user: { userId: string; role: UserRole },
  ): Promise<Project> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: this.projectInclude,
    });

    if (!project) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    // Collaborators can only view their assigned projects
    if (user.role === UserRole.COLLABORATOR) {
      const isCollaborator = project.collaborators.some(
        (collab) => collab.id === user.userId,
      );
      if (!isCollaborator) {
        throw new ForbiddenException('You do not have access to this project');
      }
    }
    return project;
  }

  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    user: { userId: string; role: UserRole },
  ): Promise<Project> {
    const existingProject = await this.prisma.project.findUnique({
      where: { id },
      include: this.projectInclude,
    });

    if (!existingProject) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    // Collaborators can only update their assigned projects
    if (user.role === UserRole.COLLABORATOR) {
      const isCollaborator = existingProject.collaborators.some(
        (collab) => collab.id === user.userId,
      );
      if (!isCollaborator) {
        throw new ForbiddenException(
          'You do not have access to update this project',
        );
      }
    }

    const { collaboratorIds, ...projectData } = updateProjectDto;
    const data: any = { ...projectData };

    if (collaboratorIds !== undefined) {
      if (user.role !== UserRole.ADMIN) {
        throw new ForbiddenException(
          'Only admins can modify project collaborators.',
        );
      }

      // Connect new collaborators and disconnect old ones.
      // This assumes `collaboratorIds` in DTO means "set these as the new collaborators".
      // A more granular approach (add/remove specific) would be more complex.
      const currentCollaboratorIds = existingProject.collaborators.map(
        (c) => c.id,
      );
      const toConnect = collaboratorIds.filter(
        (id) => !currentCollaboratorIds.includes(id),
      );
      const toDisconnect = currentCollaboratorIds.filter(
        (id) => !collaboratorIds.includes(id),
      );

      data.collaborators = {
        connect: toConnect.map((id) => ({ id })),
        disconnect: toDisconnect.map((id) => ({ id })),
      };

      // Validate if provided collaborator IDs exist
      if (toConnect.length > 0) {
        const existingUsers = await this.prisma.user.findMany({
          where: { id: { in: toConnect } },
          select: { id: true },
        });
        if (existingUsers.length !== toConnect.length) {
          throw new BadRequestException(
            'One or more collaborator IDs to connect are invalid.',
          );
        }
      }
    }

    return this.prisma.project.update({
      where: { id },
      data,
      include: this.projectInclude,
    });
  }

  // This method will be called when "saving to latest version"
  async saveLatest(
    projectId: string,
    contentJson: string,
    contentHtml: string,
    contentCss: string,
    user: { userId: string; role: UserRole },
  ): Promise<Project> {
    const existingProject = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: this.projectInclude,
    });

    if (!existingProject) {
      throw new NotFoundException(`Project with ID "${projectId}" not found`);
    }

    if (user.role === UserRole.COLLABORATOR) {
      const isCollaborator = existingProject.collaborators.some(
        (collab) => collab.id === user.userId,
      );
      if (!isCollaborator) {
        throw new ForbiddenException(
          'You do not have access to save this project',
        );
      }
    }

    // Update the project's content directly. This overwrites the 'latest' state.
    // We will assume the frontend provides the full, current content.
    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        contentJson,
        contentHtml,
        contentCss,
      },
      include: this.projectInclude,
    });
  }

  async remove(
    id: string,
    user: { userId: string; role: UserRole },
  ): Promise<{ message: string }> {
    // Only Admins can delete projects
    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can delete projects');
    }

    const existingProject = await this.prisma.project.findUnique({
      where: { id },
    });
    if (!existingProject) {
      throw new NotFoundException(`Project with ID "${id}" not found`);
    }

    // Prisma's onDelete: Cascade on Version.project means versions will be deleted automatically.
    await this.prisma.project.delete({ where: { id } });
    return {
      message: `Project with ID "${id}" has been successfully deleted.`,
    };
  }
}
