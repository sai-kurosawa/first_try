import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { UpdateOrganizationDto, OrganizationResponseDto } from './dto/organization.dto';

@Injectable()
export class UpdateOrganizationUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(id: string, dto: UpdateOrganizationDto): Promise<OrganizationResponseDto> {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // コードが変更される場合、重複チェック
    if (dto.code && dto.code !== organization.code) {
      const existingOrganization = await this.organizationRepository.findByCode(dto.code);
      if (existingOrganization) {
        throw new ConflictException('Organization with this code already exists');
      }
    }

    const updatedOrganization = organization.update(dto);
    await this.organizationRepository.update(updatedOrganization);

    return new OrganizationResponseDto({
      id: updatedOrganization.id,
      code: updatedOrganization.code,
      name: updatedOrganization.name,
      email: updatedOrganization.email,
      address: updatedOrganization.address,
      phone: updatedOrganization.phone,
      logo: updatedOrganization.logo,
      siteName: updatedOrganization.siteName,
      description: updatedOrganization.description,
      imageUrl: updatedOrganization.imageUrl,
      isActive: updatedOrganization.isActive,
      createdAt: updatedOrganization.createdAt || new Date(),
      updatedAt: updatedOrganization.updatedAt || new Date(),
    });
  }
}
