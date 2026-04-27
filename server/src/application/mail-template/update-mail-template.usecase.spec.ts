import { Test, TestingModule } from '@nestjs/testing';
import { UpdateMailTemplateUseCase } from './update-mail-template.usecase';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../../domain/mail-template/mail-template.repository';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { UserContext } from '@application/common/user-context';

describe('UpdateMailTemplateUseCase', () => {
  let useCase: UpdateMailTemplateUseCase;
  let repository: jest.Mocked<MailTemplateRepository>;
  let storeAccessService: jest.Mocked<StoreAccessService>;

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  const createUserContext = (
    organizationId: string,
    storeIds: string[] = [mockStoreId],
    isOwner = false,
  ): UserContext => ({
    employeeId: 'employee-1',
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
        UpdateMailTemplateUseCase,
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

    useCase = module.get<UpdateMailTemplateUseCase>(UpdateMailTemplateUseCase);
    repository = module.get(MAIL_TEMPLATE_REPOSITORY);
    storeAccessService = module.get(STORE_ACCESS_SERVICE);
  });

  it('should update a mail template', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';
    const dto = { name: '更新後の名前' };

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    repository.findById.mockResolvedValue(existingTemplate);
    repository.findByNameAndStoreId.mockResolvedValue(null);
    repository.update.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const result = await useCase.execute(id, dto, user);

    expect(repository.findById).toHaveBeenCalledWith(id);
    expect(repository.findByNameAndStoreId).toHaveBeenCalledWith(
      dto.name,
      existingTemplate.storeId,
    );
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
  });

  it('should throw NotFoundException when mail template not found', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';
    const dto = { name: '更新後の名前' };

    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute(id, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when mail template belongs to different organization', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';
    const dto = { name: '更新後の名前' };

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: 'different-org',
      storeId: mockStoreId,
    });

    repository.findById.mockResolvedValue(existingTemplate);

    await expect(useCase.execute(id, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw NotFoundException when store not accessible', async () => {
    const user = createUserContext(mockOrganizationId, ['other-store']);
    const id = 'template-123';
    const dto = { name: '更新後の名前' };

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    repository.findById.mockResolvedValue(existingTemplate);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue(['other-store']);

    await expect(useCase.execute(id, dto, user)).rejects.toThrow(NotFoundException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ConflictException when updating to existing name', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';
    const dto = { name: '既存の名前' };

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    const anotherTemplate = MailTemplate.create({
      name: dto.name,
      titleTemplate: '別タイトル',
      bodyTemplate: '別本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    repository.findById.mockResolvedValue(existingTemplate);
    repository.findByNameAndStoreId.mockResolvedValue(anotherTemplate);
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    await expect(useCase.execute(id, dto, user)).rejects.toThrow(ConflictException);
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should not check name conflict when name is not changed', async () => {
    const user = createUserContext(mockOrganizationId, [mockStoreId]);
    const id = 'template-123';

    const existingTemplate = MailTemplate.create({
      name: '予約確認メール',
      titleTemplate: 'タイトル',
      bodyTemplate: '本文',
      organizationId: mockOrganizationId,
      storeId: mockStoreId,
    });

    repository.findById.mockResolvedValue(existingTemplate);
    repository.update.mockResolvedValue();
    storeAccessService.getEffectiveStoreIds.mockResolvedValue([mockStoreId]);

    const dto = { name: '予約確認メール' };
    const result = await useCase.execute(id, dto, user);

    expect(repository.findByNameAndStoreId).not.toHaveBeenCalled();
  });
});
