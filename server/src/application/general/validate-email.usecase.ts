import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { ValidateEmailResponseDto } from './dto/general.dto';

@Injectable()
export class ValidateEmailUseCase {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
  ) {}

  async execute(organizationCode: string, email: string): Promise<ValidateEmailResponseDto> {
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }

    const isBanned = await this.customerRepository.existsBannedByEmail(email, organization.id);

    return { isBanned };
  }
}
