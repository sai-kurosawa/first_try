import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { PublicStoreResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';

@Injectable()
export class GetPublicStoresUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(organizationCode: string, storeId?: string): Promise<PublicStoreResponseDto[]> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;
    const [stores] = await this.storeRepository.findAllByOrganizationId(organizationId, {
      filter: { isActive: true },
    });
    // storeIdが指定されている場合はフィルタリング、そうでなければすべて返す
    const filteredStores = storeId
      ? stores.filter((store) => store.id === storeId && store.isActive)
      : stores;
    return filteredStores.map(this.toDto);
  }

  private toDto(store: Store): PublicStoreResponseDto {
    return {
      id: store.id,
      code: store.code,
      name: store.name,
      email: store.emails.length > 0 ? [...store.emails] : undefined,
      postalCode: store.postalCode ?? undefined,
      prefecture: store.prefecture ?? undefined,
      address: store.address ?? undefined,
      phone: store.phone ?? undefined,
      logo: store.logo ?? undefined,
      siteName: store.siteName ?? undefined,
      description: store.description ?? undefined,
      imageUrl: store.imageUrl ?? undefined,
      courseListImageUrl: store.courseListImageUrl ?? undefined,
      courseListDescription: store.courseListDescription ?? undefined,
      mainColor: store.mainColor ?? undefined,
      returnUrl: store.returnUrl ?? undefined,
      contactUrl: store.contactUrl ?? undefined,
      ga4MeasurementId: store.ga4MeasurementId ?? undefined,
      gtmContainerId: store.gtmContainerId ?? undefined,
      metaPixelId: store.metaPixelId ?? undefined,
      customScript: store.customScript ?? undefined,
      conversionScript: store.conversionScript ?? undefined,
      hours: store.hours ?? undefined,
      startTime: store.startTime ?? undefined,
      endTime: store.endTime ?? undefined,
      calendarSlotMinutes: store.calendarSlotMinutes ?? 15,
    };
  }
}

@Injectable()
export class GetPublicStoreUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(
    id: string,
    organizationCode: string,
    storeCode: string,
  ): Promise<PublicStoreResponseDto> {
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

    const storeById = await this.storeRepository.findById(id);
    if (!storeById || storeById.organizationId !== organizationId || !storeById.isActive) {
      throw new NotFoundException('Store not found');
    }
    return {
      id: storeById.id,
      code: storeById.code,
      name: storeById.name,
      email: storeById.emails.length > 0 ? [...storeById.emails] : undefined,
      postalCode: storeById.postalCode ?? undefined,
      prefecture: storeById.prefecture ?? undefined,
      address: storeById.address ?? undefined,
      phone: storeById.phone ?? undefined,
      logo: storeById.logo ?? undefined,
      siteName: storeById.siteName ?? undefined,
      description: storeById.description ?? undefined,
      imageUrl: storeById.imageUrl ?? undefined,
      courseListImageUrl: storeById.courseListImageUrl ?? undefined,
      courseListDescription: storeById.courseListDescription ?? undefined,
      mainColor: storeById.mainColor ?? undefined,
      returnUrl: storeById.returnUrl ?? undefined,
      contactUrl: storeById.contactUrl ?? undefined,
      ga4MeasurementId: storeById.ga4MeasurementId ?? undefined,
      gtmContainerId: storeById.gtmContainerId ?? undefined,
      metaPixelId: storeById.metaPixelId ?? undefined,
      customScript: storeById.customScript ?? undefined,
      conversionScript: storeById.conversionScript ?? undefined,
      hours: storeById.hours ?? undefined,
      startTime: storeById.startTime ?? undefined,
      endTime: storeById.endTime ?? undefined,
      calendarSlotMinutes: storeById.calendarSlotMinutes ?? 15,
    };
  }
}
