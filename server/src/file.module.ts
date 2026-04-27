import { Module } from '@nestjs/common';
import { FileService } from './infrastructure/file/file.service';
import { FileController } from './presentation/rest/file.controller';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';

@Module({
  providers: [
    FileService,
    OrganizationGuard,
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
  ],
  controllers: [FileController],
  exports: [FileService],
})
export class FileModule {}
