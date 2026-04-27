import { Test, TestingModule } from '@nestjs/testing';
import { CreateMailTemplateUseCase } from './create-mail-template.usecase';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { ConflictException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('CreateMailTemplateUseCase', () => {
  let useCase: CreateMailTemplateUseCase;
  let repository: jest.Mocked<MailTemplateRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = ['store-123'],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId,
    storeIds,
    isOwner,
  });

  beforeEach(async () => {
    const mockRepository: jest.Mocked<MailTemplateRepository> = {
      create: jest.fn(),
      createMany: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findById: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllByStoreId: jest.fn(),
      findByNameAndOrganizationId: jest.fn(),
      findByNameAndStoreId: jest.fn(),
    };

    const mockStoreAccessService: jest.Mocked<StoreAccessService> = {
      getEffectiveStoreIds: jest.fn(),
      validateStoreAccess: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateMailTemplateUseCase,
        {
          provide: MAIL_TEMPLATE_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: STORE_ACCESS_SERVICE,
          useValue: mockStoreAccessService,
        },
      ],
    }).compile();

    useCase = module.get<CreateMailTemplateUseCase>(CreateMailTemplateUseCase);
    repository = module.get(MAIL_TEMPLATE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should create a mail template', async () => {
    const user = createUserContext('org-123', ['store-123']);
    const dto = {
      name: '予約確認メール',
      titleTemplate: '【{{storeName}}】ご予約確認',
      bodyTemplate: '{{customerName}}様\n\nご予約ありがとうございます。',
      storeId: 'store-123',
      isActive: true,
    };

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-123']);
    repository.findByNameAndStoreId.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, user);

    expect(repository.findByNameAndStoreId).toHaveBeenCalledWith(dto.name, dto.storeId);
    expect(repository.create).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.titleTemplate).toBe(dto.titleTemplate);
    expect(result.bodyTemplate).toBe(dto.bodyTemplate);
    expect(result.isActive).toBe(dto.isActive);
    expect(result.organizationId).toBe(user.organizationId);
    expect(result.storeId).toBe(dto.storeId);
  });

  it('should throw ConflictException when mail template with same name exists', async () => {
    const user = createUserContext('org-123', ['store-123']);
    const dto = {
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      storeId: 'store-123',
    };

    const existingTemplate = MailTemplate.create({
      name: dto.name,
      titleTemplate: '既存タイトル',
      bodyTemplate: '既存本文',
      organizationId: user.organizationId,
      storeId: dto.storeId,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-123']);
    repository.findByNameAndStoreId.mockResolvedValue(existingTemplate);

    await expect(useCase.execute(dto, user)).rejects.toThrow(ConflictException);
    expect(repository.findByNameAndStoreId).toHaveBeenCalledWith(dto.name, dto.storeId);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
