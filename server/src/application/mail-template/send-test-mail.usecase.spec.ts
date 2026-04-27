import { Test, TestingModule } from '@nestjs/testing';
import { SendTestMailUseCase } from './send-test-mail.usecase';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { MAIL_SERVICE, MailService } from '../../domain/mail/mail.service';
import { STORE_ACCESS_SERVICE, StoreAccessService } from '../common/store-access.service';
import { Store } from '../../domain/store/store.entity';
import { Organization } from '../../domain/organization/organization.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('SendTestMailUseCase', () => {
  let useCase: SendTestMailUseCase;
  let storeAccessService: jest.Mocked<StoreAccessService>;
  let storeRepository: jest.Mocked<StoreRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let mailService: jest.Mocked<MailService>;

  const mockUser = {
    employeeId: 'emp-1',
    email: 'admin@example.com',
    organizationId: 'org-1',
    storeIds: ['store-1'],
    isOwner: false,
  };

  const mockStore = Store.create({
    code: 'ST001',
    name: 'テスト店舗',
    organizationId: 'org-1',
  });

  const mockOrganization = Organization.reconstitute({
    id: 'org-1',
    code: 'ORG001',
    name: 'テスト組織',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SendTestMailUseCase,
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: {
            getEffectiveStoreIds: jest.fn(),
            validateStoreAccess: jest.fn(),
          },
        },
        {
          provide: STORE_REPOSITORY,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: MAIL_SERVICE,
          useValue: {
            sendWithTemplate: jest.fn(),
            sendReservationConfirmation: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<SendTestMailUseCase>(SendTestMailUseCase);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
    storeRepository = module.get(STORE_REPOSITORY);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    mailService = module.get(MAIL_SERVICE);
  });

  it('should send a test email with dummy variables and real store/org data', async () => {
    storeAccessService.validateStoreAccess.mockResolvedValue();
    storeRepository.findById.mockResolvedValue(mockStore);
    organizationRepository.findById.mockResolvedValue(mockOrganization);
    mailService.sendWithTemplate.mockResolvedValue({ messageId: 'test-msg-id' });

    const dto = {
      titleTemplate: '【{{storeName}}】テスト - {{courseName}}',
      bodyTemplate: '{{customerName}} 様\n{{storeName}}\n{{orgName}}',
      recipientEmail: 'test@example.com',
      storeId: mockStore.id,
    };

    await useCase.execute(dto, mockUser);

    expect(storeAccessService.validateStoreAccess).toHaveBeenCalledWith(mockUser, dto.storeId);
    expect(storeRepository.findById).toHaveBeenCalledWith(dto.storeId);
    expect(organizationRepository.findById).toHaveBeenCalledWith(mockUser.organizationId);

    const [to, title, body, options] = mailService.sendWithTemplate.mock.calls[0];
    expect(to).toBe('test@example.com');
    expect(title).toContain('テスト店舗');
    expect(title).toContain('サンプルコース');
    expect(body).toContain('山田 太郎');
    expect(body).toContain('テスト店舗');
    expect(body).toContain('テスト組織');
    expect(options).toEqual({ fromName: 'テスト店舗' });
  });

  it('should throw NotFoundException when store is not found', async () => {
    storeAccessService.validateStoreAccess.mockResolvedValue();
    storeRepository.findById.mockResolvedValue(null);

    const dto = {
      titleTemplate: 'test',
      bodyTemplate: 'test',
      recipientEmail: 'test@example.com',
      storeId: 'nonexistent',
    };

    await expect(useCase.execute(dto, mockUser)).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when store access is denied', async () => {
    storeAccessService.validateStoreAccess.mockRejectedValue(
      new ForbiddenException('Store not accessible'),
    );

    const dto = {
      titleTemplate: 'test',
      bodyTemplate: 'test',
      recipientEmail: 'test@example.com',
      storeId: 'store-999',
    };

    await expect(useCase.execute(dto, mockUser)).rejects.toThrow(ForbiddenException);
    expect(storeRepository.findById).not.toHaveBeenCalled();
  });

  it('should replace all template variables', async () => {
    storeAccessService.validateStoreAccess.mockResolvedValue();
    storeRepository.findById.mockResolvedValue(mockStore);
    organizationRepository.findById.mockResolvedValue(mockOrganization);
    mailService.sendWithTemplate.mockResolvedValue({});

    const dto = {
      titleTemplate: '{{customerName}} {{reservationDate}} {{startTime}}',
      bodyTemplate:
        '{{customerEmail}} {{customerPhone}} {{courseName}} {{confirmationCode}} {{participantCount}}',
      recipientEmail: 'test@example.com',
      storeId: mockStore.id,
    };

    await useCase.execute(dto, mockUser);

    const [, title, body] = mailService.sendWithTemplate.mock.calls[0];
    expect(title).toBe('山田 太郎 2026年03月15日(日) 10:00');
    expect(body).toBe('yamada@example.com 090-1234-5678 サンプルコース TEST1234 1');
  });
});
