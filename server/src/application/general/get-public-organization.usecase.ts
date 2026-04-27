import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { PublicOrganizationResponseDto } from './dto/general.dto';

@Injectable()
export class GetPublicOrganizationUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(organizationCode: string): Promise<PublicOrganizationResponseDto> {
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }

    return {
      id: organization.id,
      code: organization.code,
      name: organization.name,
      logo: organization.logo ?? undefined,
      siteName: organization.siteName ?? undefined,
      description: organization.description ?? undefined,
      imageUrl: organization.imageUrl ?? undefined,
    };
  }
}
