import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import {
  AccessLogRepository,
  ACCESS_LOG_REPOSITORY,
} from '../../domain/access-log/access-log.repository';
import { AccessLog } from '../../domain/access-log/access-log.entity';
import { CreateAccessLogDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class CreateAccessLogUseCase {
  constructor(
    @Inject(ACCESS_LOG_REPOSITORY)
    private readonly accessLogRepository: AccessLogRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    dto: CreateAccessLogDto,
    organizationCode: string,
    storeCode: string,
  ): Promise<void> {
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
    const accessLog = AccessLog.create({
      fingerprintId: dto.fingerprintId,
      visitSessionId: dto.visitSessionId,
      organizationId,
      storeId,
      url: dto.url,
      referrer: dto.referrer,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      userAgent: dto.userAgent,
      browser: dto.browser,
      os: dto.os,
      device: dto.device,
      ipAddress: dto.ipAddress,
      eventType: dto.eventType,
      eventTarget: dto.eventTarget,
    });

    await this.accessLogRepository.create(accessLog);
  }
}
