import { ApiProperty } from '@nestjs/swagger';

export class FileUploadResponseDto {
  @ApiProperty({
    description: 'Uploaded file URL',
    example: '/files/courses/123e4567-e89b-12d3-a456-426614174000.jpg',
  })
  url: string;

  constructor(partial: Partial<FileUploadResponseDto>) {
    Object.assign(this, partial);
  }
}
