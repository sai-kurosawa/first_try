import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { PublicHolidayResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '@domain/store/store.repository';

@Injectable()
export class GetPublicHolidaysUseCase {
  constructor(
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(organizationCode: string, storeCode: string): Promise<PublicHolidayResponseDto[]> {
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
    const storeId = store.id;

    const [holidays] = await this.holidayRepository.findAllByOrganizationId(organizationId, {
      filter: { storeId },
      orderBy: { date: 'asc' },
    });

    return holidays.map(this.toDto);
  }

  private toDto(holiday: Holiday): PublicHolidayResponseDto {
    return {
      id: holiday.id,
      name: holiday.name,
      date: holiday.date,
    };
  }
}
