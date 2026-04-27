import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { UpdateStoreInfoDto, StoreResponseDto } from './dto/store.dto';

/**
 * オーナー以外のユーザーが所属店舗の情報を更新するユースケース。
 * 店舗コード(code)と有効無効(isActive)は更新しない。
 */
@Injectable()
export class UpdateStoreInfoUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateStoreInfoDto,
    organizationId: string,
  ): Promise<StoreResponseDto> {
    const store = await this.storeRepository.findById(id);

    if (!store || store.organizationId !== organizationId) {
      throw new NotFoundException('Store not found');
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
