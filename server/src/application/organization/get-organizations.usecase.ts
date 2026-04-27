import { Inject, Injectable } from '@nestjs/common';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
  OrganizationFilter,
} from '../../domain/organization/organization.repository';
import { OrganizationResponseDto } from './dto/organization.dto';

@Injectable()
export class GetOrganizationsUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(paginationParams?: {
    skip?: number;
    take?: number;
    filter?: OrganizationFilter;
    orderBy?: { [key: string]: 'asc' | 'desc' };
  }): Promise<{ items: OrganizationResponseDto[]; total: number }> {
    const [organizations, total] = await this.organizationRepository.findAll(paginationParams);

    return {
      items: organizations.map(
        (org) =>
          new OrganizationResponseDto({
            id: org.id,
            code: org.code,
            name: org.name,
            email: org.email,
            address: org.address,
            phone: org.phone,
            logo: org.logo,
            siteName: org.siteName,
            description: org.description,
            imageUrl: org.imageUrl,
            isActive: org.isActive,
            createdAt: org.createdAt || new Date(),
            updatedAt: org.updatedAt || new Date(),
          }),
      ),
      total,
    };
  }
}
