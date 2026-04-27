import { Injectable } from '@nestjs/common';
import { AccessLogRepository } from '../../domain/access-log/access-log.repository';
import { AccessLog } from '../../domain/access-log/access-log.entity';
import { PrismaService } from './prisma.service';

@Injectable()
export class AccessLogRepositoryImpl implements AccessLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(accessLog: AccessLog): Promise<void> {
    await this.prisma.accessLog.create({
      data: {
        id: accessLog.id,
        fingerprintId: accessLog.fingerprintId,
        visitSessionId: accessLog.visitSessionId,
        organizationId: accessLog.organizationId,
        storeId: accessLog.storeId,
        url: accessLog.url,
        referrer: accessLog.referrer,
        utmSource: accessLog.utmSource,
        utmMedium: accessLog.utmMedium,
        utmCampaign: accessLog.utmCampaign,
        userAgent: accessLog.userAgent,
        browser: accessLog.browser,
        os: accessLog.os,
        device: accessLog.device,
        ipAddress: accessLog.ipAddress,
        eventType: accessLog.eventType,
        eventTarget: accessLog.eventTarget,
        createdAt: accessLog.createdAt,
      },
    });
  }
}
