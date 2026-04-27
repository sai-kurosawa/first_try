import { ApiProperty } from '@nestjs/swagger';

export class MailTemplatePreviewResponseDto {
  @ApiProperty({ description: 'Rendered title' })
  title: string;

  @ApiProperty({ description: 'Rendered body' })
  body: string;

  constructor(partial: Partial<MailTemplatePreviewResponseDto>) {
    Object.assign(this, partial);
  }
}
