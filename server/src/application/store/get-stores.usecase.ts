import { Inject, Injectable } from '@nestjs/common';
import {
  STORE_REPOSITORY,
  StoreRepository,
  StoreFilter,
} from '../../domain/store/store.repository';
import { StoreResponseDto } from './dto/store.dto';

@Injectable()
export class GetStoresUseCase {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    organizationId: string,
    paginationParams?: {
      skip?: number;
      take?: number;
      filter?: StoreFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: StoreResponseDto[]; total: number }> {
    const [stores, total] = await this.storeRepository.findAllByOrganizationId(
      organizationId,
      paginationParams,
    );

    return {
      items: stores.map(
        (store) =>
          new StoreResponseDto({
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
          }),
      ),
      total,
    };
  }
}
