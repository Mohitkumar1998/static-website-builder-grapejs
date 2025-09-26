// src/export/export.controller.ts
import {
  Controller,
  Get,
  Param,
  Res,
  UseGuards,
  Req,
  Query,
  HttpStatus,
  HttpException,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ExportService } from './export.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from '@prisma/client';
import type { Response } from 'express'; // Import Response from express
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: {
    userId: string;
    email: string;
    role: UserRole;
  };
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('project/:projectId')
  async exportProject(
    @Param('projectId') projectId: string,
    @Query('versionId') versionId: string | undefined, // Optional query parameter for specific version
    @Req() req: RequestWithUser,
    @Res() res: Response, // Inject Response object for manual header control
  ) {
    try {
      const archiveStream = await this.exportService.exportProject(
        projectId,
        versionId,
        req.user,
      );

      // Set response headers for file download
      res.set({
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${projectId}${versionId ? '-' + versionId : ''}.zip"`,
        'Access-Control-Expose-Headers': 'Content-Disposition', // Needed for CORS to see Content-Disposition header
      });

      // Pipe the archive stream directly to the response
      archiveStream.pipe(res);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw new HttpException(error.message, error.getStatus());
      }
      throw new HttpException(
        'Failed to export project',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
