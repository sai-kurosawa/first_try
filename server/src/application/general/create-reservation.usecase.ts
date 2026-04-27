import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import { CreateReservationDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class CreateReservationUseCase {
  constructor(
    private readonly reservationDomainService: ReservationDomainService,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    organizationCode: string,
    storeCode: string,
    dto: CreateReservationDto,
  ): Promise<{ reservationId: string; confirmationCode: string }> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const { reservation } = await this.reservationDomainService.createReservationWithCustomer({
      organizationId,
      sessionId: dto.sessionId,
      customerName: dto.customerName,
      customerEmail: dto.customerEmail,
      customerPhone: dto.customerPhone,
      customerNameKana: dto.customerNameKana,
      customerGender: dto.customerGender,
      customerBirthDate: dto.customerBirthDate,
      customerAge: dto.customerAge,
      referralSource: dto.referralSource,
      referralSourceOther: dto.referralSourceOther,
      purpose: dto.purpose,
      purposeOther: dto.purposeOther,
      notes: dto.notes,
      isOptIn: dto.isOptIn,
      participantCount: dto.participantCount,
      selectedOptions: dto.selectedOptions,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      utmContent: dto.utmContent,
      utmTerm: dto.utmTerm,
      fingerprintId: dto.fingerprintId,
      visitSessionId: dto.visitSessionId,
    });

    return {
      reservationId: reservation.id,
      confirmationCode: reservation.confirmationCode,
    };
  }
}
