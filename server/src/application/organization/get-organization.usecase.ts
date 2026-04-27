import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { OrganizationResponseDto } from './dto/organization.dto';

@Injectable()
export class GetOrganizationUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(id: string): Promise<OrganizationResponseDto> {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return new OrganizationResponseDto({
      id: organization.id,
      code: organization.code,
      name: organization.name,
      email: organization.email,
      address: organization.address,
      phone: organization.phone,
      logo: organization.logo,
      siteName: organization.siteName,
      description: organization.description,
      imageUrl: organization.imageUrl,
      isActive: organization.isActive,
      createdAt: organization.createdAt || new Date(),
      updatedAt: organization.updatedAt || new Date(),
    });
  }
}
