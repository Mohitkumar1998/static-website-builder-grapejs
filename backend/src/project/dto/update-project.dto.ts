// src/project/dto/update-project.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectDto } from './create-project.dto';
import { IsString, IsOptional, IsArray, IsUUID } from 'class-validator';

export class UpdateProjectDto extends PartialType(CreateProjectDto) {
  // Only explicitly redefine fields if their validation or type needs to change
  // for updates compared to creation.
  // For collaboratorIds, we might want to specify it again for clarity or
  // if it's treated differently on update (e.g., replace all vs. add/remove specific).
  @IsArray()
  @IsUUID(4, {
    each: true,
    message: 'Each collaborator ID must be a valid UUID',
  })
  @IsOptional()
  collaboratorIds?: string[]; // Allows updating collaborators
}
