import { Inject, Injectable, ConflictException, Logger } from '@nestjs/common';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { Store } from '../../domain/store/store.entity';
import { CreateStoreDto, StoreResponseDto } from './dto/store.dto';
import { InitializeStoreDataUseCase } from './initialize-store-data.usecase';

@Injectable()
export class CreateStoreUseCase {
  private readonly logger = new Logger(CreateStoreUseCase.name);

  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    private readonly initializeStoreDataUseCase: InitializeStoreDataUseCase,
  ) {}

  async execute(dto: CreateStoreDto, organizationId: string): Promise<StoreResponseDto> {
    const existingStore = await this.storeRepository.findByCode(dto.code, organizationId);

    if (existingStore) {
      throw new ConflictException('Store with this code already exists');
    }

    const store = Store.create({
      ...dto,
      organizationId,
    });

    await this.storeRepository.create(store);

    try {
      await this.initializeStoreDataUseCase.execute(store.id, organizationId);
    } catch (error) {
      this.logger.warn(
        `Failed to initialize default data for store ${store.id}`,
        error instanceof Error ? error.stack : String(error),
      );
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
