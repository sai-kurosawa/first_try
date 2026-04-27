import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { UpdateStoreDto, StoreResponseDto } from './dto/store.dto';

@Injectable()
export class UpdateStoreUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateStoreDto,
    organizationId: string,
  ): Promise<StoreResponseDto> {
    const store = await this.storeRepository.findById(id);

    if (!store || store.organizationId !== organizationId) {
      throw new NotFoundException('Store not found');
    }

    if (dto.code && dto.code !== store.code) {
      const existingStore = await this.storeRepository.findByCode(dto.code, organizationId);
      if (existingStore) {
        throw new ConflictException('Store with this code already exists');
      }
    }

    const updatedStore = store.update(dto);

    await this.storeRepository.update(updatedStore);

    return new StoreResponseDto({
      id: updatedStore.id,
      code: updatedStore.code,
      name: updatedStore.name,
      organizationId: updatedStore.organizationId,
      email: [...updatedStore.emails],
      postalCode: updatedStore.postalCode,
      prefecture: updatedStore.prefecture,
      address: updatedStore.address,
      phone: updatedStore.phone,
      logo: updatedStore.logo,
      siteName: updatedStore.siteName,
      description: updatedStore.description,
      imageUrl: updatedStore.imageUrl,
      courseListImageUrl: updatedStore.courseListImageUrl,
      courseListDescription: updatedStore.courseListDescription,
      mainColor: updatedStore.mainColor,
      returnUrl: updatedStore.returnUrl,
      contactUrl: updatedStore.contactUrl,
      ga4MeasurementId: updatedStore.ga4MeasurementId,
      gtmContainerId: updatedStore.gtmContainerId,
      metaPixelId: updatedStore.metaPixelId,
      customScript: updatedStore.customScript,
      conversionScript: updatedStore.conversionScript,
      isActive: updatedStore.isActive,
      hours: updatedStore.hours,
      startTime: updatedStore.startTime,
      endTime: updatedStore.endTime,
      calendarSlotMinutes: updatedStore.calendarSlotMinutes,
      createdAt: updatedStore.createdAt,
      updatedAt: updatedStore.updatedAt,
    });
  }
}
