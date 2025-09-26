// src/version/version.service.ts
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVersionDto } from './dto/create-version.dto';
import { Project, UserRole, Version } from '@prisma/client';

@Injectable()
export class VersionService {
  constructor(private prisma: PrismaService) {}

  // Helper to check user access to a project
  private async checkProjectAccess(
    projectId: string,
    user: { userId: string; role: UserRole },
  ) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { collaborators: { select: { id: true } } },
    });

    if (!project) {
      throw new NotFoundException(`Project with ID "${projectId}" not found.`);
    }

    if (user.role === UserRole.COLLABORATOR) {
      const isCollaborator = project.collaborators.some(
        (collab) => collab.id === user.userId,
      );
      if (!isCollaborator) {
        throw new ForbiddenException('You do not have access to this project.');
      }
    }
    return project;
  }

  // Create a new version based on the project's current 'latest' content
  async create(
    projectId: string,
    createVersionDto: CreateVersionDto,
    user: { userId: string; role: UserRole },
  ): Promise<Version> {
    const project = await this.checkProjectAccess(projectId, user);

    // Check for unique version name within this project
    const existingVersion = await this.prisma.version.findUnique({
      where: {
        projectId_versionName: {
          projectId: projectId,
          versionName: createVersionDto.versionName,
        },
      },
    });
    if (existingVersion) {
      throw new BadRequestException(
        `Version with name "${createVersionDto.versionName}" already exists for this project.`,
      );
    }

    // Create the new version, copying content from the project's current latest
    const newVersion = await this.prisma.version.create({
      data: {
        projectId: projectId,
        versionName: createVersionDto.versionName,
        contentJson: project.contentJson,
        contentHtml: project.contentHtml,
        contentCss: project.contentCss,
      },
    });

    return newVersion;
  }

  // Find all versions for a specific project
  async findAllByProject(
    projectId: string,
    user: { userId: string; role: UserRole },
  ): Promise<Version[]> {
    await this.checkProjectAccess(projectId, user); // Ensure user has access to the project

    return this.prisma.version.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }, // Latest versions first
      select: {
        // Exclude large content fields for listing
        id: true,
        versionName: true,
        createdAt: true,
        projectId: true,
        contentJson: true,
        contentHtml: true,
        contentCss: true,
        // projectIsLatest: true, // Cannot directly select relations in a simple 'select'
      },
    });
  }

  // Find a single version by ID
  async findOne(
    versionId: string,
    user: { userId: string; role: UserRole },
  ): Promise<Version> {
    const version = await this.prisma.version.findUnique({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException(`Version with ID "${versionId}" not found.`);
    }

    // Check project access for the version's parent project
    await this.checkProjectAccess(version.projectId, user);

    return version;
  }

  // This method applies a specific version's content back to the project's 'latest' state.
  // This is like "restoring" a version.
  async applyVersionToProject(
    versionId: string,
    user: { userId: string; role: UserRole },
  ): Promise<Project> {
    const version = await this.prisma.version.findUnique({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException(`Version with ID "${versionId}" not found.`);
    }

    await this.checkProjectAccess(version.projectId, user); // Ensure user has access to the project

    // Update the project's current content with this version's content
    return this.prisma.project.update({
      where: { id: version.projectId },
      data: {
        contentJson: version.contentJson,
        contentHtml: version.contentHtml,
        contentCss: version.contentCss,
        latestVersionId: version.id, // Update the project's latestVersionId to this version
      },
      include: {
        collaborators: { select: { id: true, email: true, role: true } },
        latestVersion: {
          select: { id: true, versionName: true, createdAt: true },
        },
      },
    });
  }

  async remove(
    versionId: string,
    user: { userId: string; role: UserRole },
  ): Promise<{ message: string }> {
    const version = await this.prisma.version.findUnique({
      where: { id: versionId },
    });

    if (!version) {
      throw new NotFoundException(`Version with ID "${versionId}" not found.`);
    }

    // Only Admins can delete versions, or collaborators for their projects.
    // However, for simplicity and safety against accidental data loss, let's make it ADMIN-only for now.
    // If a collaborator deletes a version, what if it's the only backup?
    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can delete versions.');
    }

    // If the version being deleted is currently marked as the project's latest version,
    // we should set the project's latestVersionId to null or to another version.
    // Setting to null is safer to prevent unexpected data assignment.
    const project = await this.prisma.project.findUnique({
      where: { id: version.projectId },
      select: { latestVersionId: true },
    });

    if (project && project.latestVersionId === version.id) {
      await this.prisma.project.update({
        where: { id: version.projectId },
        data: { latestVersionId: null },
      });
    }

    await this.prisma.version.delete({ where: { id: versionId } });
    return {
      message: `Version with ID "${versionId}" has been successfully deleted.`,
    };
  }
}
