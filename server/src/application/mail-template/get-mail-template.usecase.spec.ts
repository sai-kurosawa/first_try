import { Test, TestingModule } from '@nestjs/testing';
import { GetMailTemplateUseCase } from './get-mail-template.usecase';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('GetMailTemplateUseCase', () => {
  let useCase: GetMailTemplateUseCase;
  let repository: jest.Mocked<MailTemplateRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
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
        GetMailTemplateUseCase,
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

    useCase = module.get<GetMailTemplateUseCase>(GetMailTemplateUseCase);
    repository = module.get(MAIL_TEMPLATE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should return a mail template', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(existingTemplate);

    const result = await useCase.execute(id, mockStoreId, user);

    expect(repository.findById).toHaveBeenCalledWith(id);
    expect(result.name).toBe(existingTemplate.name);
    expect(result.titleTemplate).toBe(existingTemplate.titleTemplate);
    expect(result.bodyTemplate).toBe(existingTemplate.bodyTemplate);
    expect(result.isActive).toBe(existingTemplate.isActive);
  });

  it('should throw NotFoundException when mail template not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(id, mockStoreId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when mail template belongs to different store', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: 'different-store',
    });

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findById.mockResolvedValue(existingTemplate);

    await expect(useCase.execute(id, mockStoreId, user)).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when storeId is not accessible', async () => {
    const user = createUserContext(mockOrganizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(useCase.execute('template-1', 'store-2', user)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute('template-1', mockStoreId, user)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
