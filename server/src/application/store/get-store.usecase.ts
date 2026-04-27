import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { StoreResponseDto } from './dto/store.dto';

@Injectable()
export class GetStoreUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<StoreResponseDto> {
    const store = await this.storeRepository.findById(id);

    if (!store || store.organizationId !== organizationId) {
      throw new NotFoundException('Store not found');
    }

    return new StoreResponseDto({
      id: store.id,
      code: store.code,
      name: store.name,
      organizationId: store.organizationId,
      email: [...store.emails],
      postalCode: store.postalCode,
      prefecture: store.prefecture,
      address: store.address,
      phone: store.phone,
      logo: store.logo,
      siteName: store.siteName,
      description: store.description,
      imageUrl: store.imageUrl,
      courseListImageUrl: store.courseListImageUrl,
      courseListDescription: store.courseListDescription,
      mainColor: store.mainColor,
      returnUrl: store.returnUrl,
      contactUrl: store.contactUrl,
      ga4MeasurementId: store.ga4MeasurementId,
      gtmContainerId: store.gtmContainerId,
      metaPixelId: store.metaPixelId,
      customScript: store.customScript,
      conversionScript: store.conversionScript,
      isActive: store.isActive,
      hours: store.hours,
      startTime: store.startTime,
      endTime: store.endTime,
      calendarSlotMinutes: store.calendarSlotMinutes,
      createdAt: store.createdAt,
      updatedAt: store.updatedAt,
    });
  }
}
