// src/project/dto/create-project.dto.ts
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsArray,
  IsUUID,
} from 'class-validator';

export class CreateProjectDto {
  @IsString({ message: 'Project name must be a string' })
  @IsNotEmpty({ message: 'Project name cannot be empty' })
  name: string;

  @IsString({ message: 'Project description must be a string' })
  @IsOptional()
  description?: string;

  // Initial GrapesJS content. Can be empty for a new project.
  @IsString({ message: 'Content JSON must be a string' })
  @IsOptional()
  contentJson?: string = '{}'; // Default to empty JSON

  @IsString({ message: 'Content HTML must be a string' })
  @IsOptional()
  contentHtml?: string = '';

  @IsString({ message: 'Content CSS must be a string' })
  @IsOptional()
  contentCss?: string = '';

  // Collaborator IDs to assign at creation (Admin-only)
  @IsArray()
  @IsUUID(4, {
    each: true,
    message: 'Each collaborator ID must be a valid UUID',
  })
  @IsOptional()
  collaboratorIds?: string[];
}
