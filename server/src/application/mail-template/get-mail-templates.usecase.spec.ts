import { Test, TestingModule } from '@nestjs/testing';
import { GetMailTemplatesUseCase } from './get-mail-templates.usecase';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';
import { ForbiddenException } from '@nestjs/common';

describe('GetMailTemplatesUseCase', () => {
  let useCase: GetMailTemplatesUseCase;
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
        GetMailTemplatesUseCase,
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

    useCase = module.get<GetMailTemplatesUseCase>(GetMailTemplatesUseCase);
    repository = module.get(MAIL_TEMPLATE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should return all mail templates', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const templates = [
      MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル1',
        bodyTemplate: '本文1',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      }),
      MailTemplate.create({
        name: 'リマインダーメール',
        titleTemplate: 'タイトル2',
        bodyTemplate: '本文2',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      }),
    ];

    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findAllByStoreId.mockResolvedValue([templates, 2]);

    const result = await useCase.execute(mockStoreId, user);

    expect(repository.findAllByStoreId).toHaveBeenCalledWith(mockStoreId, undefined);
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.items[0].name).toBe(templates[0].name);
    expect(result.items[1].name).toBe(templates[1].name);
  });

  it('should return empty array when no mail templates exist', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);
    repository.findAllByStoreId.mockResolvedValue([[], 0]);

    const result = await useCase.execute(mockStoreId, user);

    expect(repository.findAllByStoreId).toHaveBeenCalledWith(mockStoreId, undefined);
    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('should throw ForbiddenException when storeId is not accessible', async () => {
    const user = createUserContext(mockOrganizationId, ['store-1']);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['store-1']);

    await expect(useCase.execute('store-2', user)).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when effectiveStoreIds is empty', async () => {
    const user = createUserContext(mockOrganizationId, []);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([]);

    await expect(useCase.execute(mockStoreId, user)).rejects.toThrow(ForbiddenException);
  });
});
