// src/version/dto/create-version.dto.ts
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateVersionDto {
  @IsString({ message: 'Version name must be a string' })
  @IsNotEmpty({ message: 'Version name cannot be empty' })
  @MaxLength(100, { message: 'Version name cannot exceed 100 characters' })
  versionName: string;

  // The content itself will be taken from the project's current latest content
  // so we don't include content fields in the DTO for creation.
}
