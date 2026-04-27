import { Inject, Injectable, ConflictException } from '@nestjs/common';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { CreateOrganizationDto, OrganizationResponseDto } from './dto/organization.dto';

@Injectable()
export class CreateOrganizationUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(dto: CreateOrganizationDto): Promise<OrganizationResponseDto> {
    const existingOrganization = await this.organizationRepository.findByCode(dto.code);

    if (existingOrganization) {
      throw new ConflictException('Organization with this code already exists');
    }

    const organization = Organization.create({
      ...dto,
    });

    await this.organizationRepository.create(organization);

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
