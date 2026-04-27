import { Test, TestingModule } from '@nestjs/testing';
import { AccessLogRepositoryImpl } from './access-log.repository.impl';
import { PrismaService } from './prisma.service';
import { AccessLog } from '../../domain/access-log/access-log.entity';

describe('AccessLogRepositoryImpl', () => {
  let repository: AccessLogRepositoryImpl;
  let mockPrismaService: {
    accessLog: {
      create: jest.Mock;
    };
  };

  beforeEach(async () => {
    mockPrismaService = {
      accessLog: {
        create: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccessLogRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<AccessLogRepositoryImpl>(AccessLogRepositoryImpl);
  });

  describe('create', () => {
    it('should create an access log', async () => {
      const accessLog = AccessLog.create({
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        referrer: 'https://google.com',
        utmSource: 'google',
        utmMedium: 'cpc',
        utmCampaign: 'test',
        userAgent: 'Mozilla/5.0',
        browser: 'Chrome',
        os: 'Windows',
        device: 'desktop',
        ipAddress: '192.168.1.1',
        eventType: 'click',
        eventTarget: 'button',
      });

      mockPrismaService.accessLog.create.mockResolvedValue(accessLog);

      await repository.create(accessLog);

      expect(mockPrismaService.accessLog.create).toHaveBeenCalledWith({
        data: {
          id: accessLog.id,
          fingerprintId: accessLog.fingerprintId,
          visitSessionId: accessLog.visitSessionId,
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
    });

    it('should create an access log with optional fields as undefined', async () => {
      const accessLog = AccessLog.create({
        fingerprintId: 'fingerprint-123',
        visitSessionId: 'session-123',
        url: 'https://example.com',
        userAgent: 'Mozilla/5.0',
      });

      mockPrismaService.accessLog.create.mockResolvedValue(accessLog);

      await repository.create(accessLog);

      expect(mockPrismaService.accessLog.create).toHaveBeenCalledWith({
        data: {
          id: accessLog.id,
          fingerprintId: accessLog.fingerprintId,
          visitSessionId: accessLog.visitSessionId,
          url: accessLog.url,
          referrer: undefined,
          utmSource: undefined,
          utmMedium: undefined,
          utmCampaign: undefined,
          userAgent: accessLog.userAgent,
          browser: undefined,
          os: undefined,
          device: undefined,
          ipAddress: undefined,
          eventType: 'pageview',
          eventTarget: undefined,
          createdAt: accessLog.createdAt,
        },
      });
    });
  });
});
