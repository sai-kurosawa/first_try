import { Test, TestingModule } from '@nestjs/testing';
import { CreateAccessLogUseCase } from './create-access-log.usecase';
import {
  ACCESS_LOG_REPOSITORY,
  AccessLogRepository,
} from '../../domain/access-log/access-log.repository';
import { AccessLog } from '../../domain/access-log/access-log.entity';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { Store } from '../../domain/store/store.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('CreateAccessLogUseCase', () => {
  let useCase: CreateAccessLogUseCase;
  let repository: jest.Mocked<AccessLogRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let storeRepository: jest.Mocked<StoreRepository>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';
  const mockOrganizationCode = 'org-code';
  const mockStoreCode = 'store-code';

  beforeEach(async () => {
    const mockRepository: jest.Mocked<AccessLogRepository> = {
      create: jest.fn(),
    };

    const mockOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockStoreRepository: jest.Mocked<StoreRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockStore),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateAccessLogUseCase,
        {
          provide: ACCESS_LOG_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: mockOrganizationRepository,
        },
        {
          provide: STORE_REPOSITORY,
          useValue: mockStoreRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateAccessLogUseCase>(CreateAccessLogUseCase);
    repository = module.get(ACCESS_LOG_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    storeRepository = module.get(STORE_REPOSITORY);
  });

  it('should create an access log', async () => {
    const dto = {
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
      eventType: 'pageview',
      eventTarget: 'button',
    };

    repository.create.mockResolvedValue();

    await useCase.execute(dto, mockOrganizationCode, mockStoreCode);

    expect(repository.create).toHaveBeenCalled();
    const callArg = repository.create.mock.calls[0][0];
    expect(callArg).toBeInstanceOf(AccessLog);
    expect(callArg.fingerprintId).toBe(dto.fingerprintId);
    expect(callArg.visitSessionId).toBe(dto.visitSessionId);
    expect(callArg.url).toBe(dto.url);
    expect(callArg.referrer).toBe(dto.referrer);
    expect(callArg.utmSource).toBe(dto.utmSource);
    expect(callArg.utmMedium).toBe(dto.utmMedium);
    expect(callArg.utmCampaign).toBe(dto.utmCampaign);
    expect(callArg.userAgent).toBe(dto.userAgent);
    expect(callArg.browser).toBe(dto.browser);
    expect(callArg.os).toBe(dto.os);
    expect(callArg.device).toBe(dto.device);
    expect(callArg.ipAddress).toBe(dto.ipAddress);
    expect(callArg.eventType).toBe(dto.eventType);
    expect(callArg.eventTarget).toBe(dto.eventTarget);
    expect(callArg.organizationId).toBe(mockOrganizationId);
    expect(callArg.storeId).toBe(mockStoreId);
  });

  it('should create an access log with default eventType', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    repository.create.mockResolvedValue();

    await useCase.execute(dto, mockOrganizationCode, mockStoreCode);

    expect(repository.create).toHaveBeenCalled();
    const callArg = repository.create.mock.calls[0][0];
    expect(callArg.eventType).toBe('pageview');
  });

  it('should create an access log with optional fields as undefined', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    repository.create.mockResolvedValue();

    await useCase.execute(dto, mockOrganizationCode, mockStoreCode);

    expect(repository.create).toHaveBeenCalled();
    const callArg = repository.create.mock.calls[0][0];
    expect(callArg.referrer).toBeUndefined();
    expect(callArg.utmSource).toBeUndefined();
    expect(callArg.utmMedium).toBeUndefined();
    expect(callArg.utmCampaign).toBeUndefined();
    expect(callArg.browser).toBeUndefined();
    expect(callArg.os).toBeUndefined();
    expect(callArg.device).toBeUndefined();
    expect(callArg.ipAddress).toBeUndefined();
    expect(callArg.eventTarget).toBeUndefined();
  });

  it('should throw NotFoundException when organization not found', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute(dto, 'non-existent', mockStoreCode)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    const inactiveOrganization = Organization.reconstitute({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(inactiveOrganization);

    await expect(useCase.execute(dto, mockOrganizationCode, mockStoreCode)).rejects.toThrow(
      ForbiddenException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store not found', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    storeRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute(dto, mockOrganizationCode, 'non-existent')).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store is inactive', async () => {
    const dto = {
      fingerprintId: 'fingerprint-123',
      visitSessionId: 'session-123',
      url: 'https://example.com',
      userAgent: 'Mozilla/5.0',
    };

    const inactiveStore = Store.reconstitute({
      id: mockStoreId,
      code: mockStoreCode,
      name: 'Test Store',
      organizationId: mockOrganizationId,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    storeRepository.findByCode.mockResolvedValue(inactiveStore);

    await expect(useCase.execute(dto, mockOrganizationCode, mockStoreCode)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.create).not.toHaveBeenCalled();
  });
});
