// src/export/export.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import archiver from 'archiver';
import { Readable } from 'stream';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class ExportService {
  constructor(private prisma: PrismaService) {}

  /**
   * Exports a project's content (HTML, CSS, JS) as a ZIP archive.
   * @param projectId The ID of the project to export.
   * @param versionId Optional: The ID of a specific version to export. If not provided, the project's latest content is exported.
   * @param user The authenticated user's details for access control.
   * @returns A Readable stream of the ZIP archive.
   */
  async exportProject(
    projectId: string,
    versionId: string | undefined,
    user: { userId: string; role: UserRole },
  ): Promise<Readable> {
    let contentHtml: string;
    let contentCss: string;
    let projectName: string;

    const selectFields = {
      id: true,
      name: true,
      contentHtml: true,
      contentCss: true,
      collaborators: {
        select: { id: true },
      },
      latestVersion: {
        select: { id: true, contentHtml: true, contentCss: true },
      },
    };

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: selectFields,
    });

    if (!project) {
      throw new NotFoundException(`Project with ID "${projectId}" not found.`);
    }

    // Access control: Collaborators can only export their assigned projects
    if (user.role === UserRole.COLLABORATOR) {
      const isCollaborator = project.collaborators.some(
        (collab) => collab.id === user.userId,
      );
      if (!isCollaborator) {
        throw new ForbiddenException(
          'You do not have access to export this project.',
        );
      }
    }

    projectName = project.name;

    if (versionId) {
      // Export a specific version
      const version = await this.prisma.version.findUnique({
        where: { id: versionId, projectId: projectId }, // Ensure version belongs to this project
      });

      if (!version) {
        throw new NotFoundException(
          `Version with ID "${versionId}" not found for project "${projectId}".`,
        );
      }

      contentHtml = version.contentHtml;
      contentCss = version.contentCss;
    } else {
      // Export the project's current latest content
      contentHtml = project.contentHtml;
      contentCss = project.contentCss;
    }

    // --- Archiving Logic ---
    const archive = archiver('zip', {
      zlib: { level: 9 }, // Sets the compression level
    });

    const output = new Readable({
      read() {}, // Required for a readable stream, but data is pushed
    });

    archive.on('error', (err) => output.emit('error', err));
    archive.on('end', () => output.push(null)); // Signal end of stream

    // Pipe archive data to the output stream
      

    // Create a simple index.html wrapper
    const finalHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
    <style>${contentCss}</style>
</head>
<body>
    ${contentHtml}
    <!-- GrapesJS often generates inline JS or assumes a runtime.
         For a simple export, we're not including a full GrapesJS runtime.
         If custom JS blocks are part of the GrapesJS content, they would be here.
         For now, we'll assume JS is embedded in contentHtml or handled by GrapesJS itself.
         If specific JS assets are needed, they would be added to the archive here.
    -->
</body>
</html>
`;

    archive.append(finalHtml, { name: 'index.html' });

    // Assuming assets (images, fonts, etc.) are managed by GrapesJS and either:
    // 1. Inlined in content (base64)
    // 2. Referenced by external URLs (will still work on export)
    // 3. Or, if GrapesJS produces a list of assets to export, this is where we'd fetch them
    // For now, a simple HTML/CSS export is sufficient.

    await archive.finalize(); // Finalize the archive (must be awaited or handled with .then)

    return output;
  }
}
