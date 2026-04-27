import { Test, TestingModule } from '@nestjs/testing';
import { MailTemplateRepositoryImpl } from './mail-template.repository.impl';
import { PrismaService } from './prisma.service';
import { MailTemplate } from '../../domain/mail-template/mail-template.entity';

describe('MailTemplateRepositoryImpl', () => {
  let repository: MailTemplateRepositoryImpl;
  let mockPrismaService: {
    mailTemplate: {
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      findUnique: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      findFirst: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  beforeEach(async () => {
    mockPrismaService = {
      mailTemplate: {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        findFirst: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailTemplateRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<MailTemplateRepositoryImpl>(MailTemplateRepositoryImpl);
  });

  describe('create', () => {
    it('should create a new mail template', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      mockPrismaService.mailTemplate.create.mockResolvedValue({});

      await repository.create(mailTemplate);

      expect(mockPrismaService.mailTemplate.create).toHaveBeenCalled();
    });

    it('should throw error when create fails', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      const error = new Error('Database error');
      mockPrismaService.mailTemplate.create.mockRejectedValue(error);

      await expect(repository.create(mailTemplate)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      const error = { message: 'String error' };
      mockPrismaService.mailTemplate.create.mockRejectedValue(error);

      await expect(repository.create(mailTemplate)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update an existing mail template', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      mockPrismaService.mailTemplate.update.mockResolvedValue({});

      await repository.update(mailTemplate);

      expect(mockPrismaService.mailTemplate.update).toHaveBeenCalledWith({
        where: { id: mailTemplate.id },
        data: {
          name: mailTemplate.name,
          titleTemplate: mailTemplate.titleTemplate,
          bodyTemplate: mailTemplate.bodyTemplate,
          isActive: mailTemplate.isActive,
          updatedAt: mailTemplate.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      const error = new Error('Database error');
      mockPrismaService.mailTemplate.update.mockRejectedValue(error);

      await expect(repository.update(mailTemplate)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const mailTemplate = MailTemplate.create({
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
      });

      const error = { message: 'String error' };
      mockPrismaService.mailTemplate.update.mockRejectedValue(error);

      await expect(repository.update(mailTemplate)).rejects.toEqual(error);
    });
  });

  describe('delete', () => {
    it('should delete a mail template', async () => {
      const id = 'template-123';

      mockPrismaService.mailTemplate.delete.mockResolvedValue({});

      await repository.delete(id);

      expect(mockPrismaService.mailTemplate.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw error when delete fails', async () => {
      const id = 'template-123';
      const error = new Error('Database error');
      mockPrismaService.mailTemplate.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const id = 'template-123';
      const error = { message: 'String error' };
      mockPrismaService.mailTemplate.delete.mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should return a mail template when found', async () => {
      const id = 'template-123';
      const prismaMailTemplate = {
        id,
        name: '予約確認メール',
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.mailTemplate.findUnique.mockResolvedValue(prismaMailTemplate);

      const result = await repository.findById(id);

      expect(mockPrismaService.mailTemplate.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
      expect(result).not.toBeNull();
      expect(result?.id).toBe(id);
    });

    it('should return null when not found', async () => {
      mockPrismaService.mailTemplate.findUnique.mockResolvedValue(null);

      const result = await repository.findById('missing');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.mailTemplate.findUnique.mockRejectedValue(error);

      await expect(repository.findById('template-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.mailTemplate.findUnique.mockRejectedValue(error);

      await expect(repository.findById('template-123')).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should return mail templates with pagination and filter', async () => {
      const prismaMailTemplates = [
        {
          id: 'template-1',
          name: '予約確認メール',
          titleTemplate: 'タイトル1',
          bodyTemplate: '本文1',
          organizationId: mockOrganizationId,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.mailTemplate.findMany.mockResolvedValue(prismaMailTemplates);
      mockPrismaService.mailTemplate.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 0,
        take: 10,
        filter: { name: '予約' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.mailTemplate.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          name: { contains: '予約' },
        },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.mailTemplate.findMany.mockResolvedValue([]);
      mockPrismaService.mailTemplate.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { name: 'asc' },
      });

      expect(mockPrismaService.mailTemplate.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should work with undefined params', async () => {
      mockPrismaService.mailTemplate.findMany.mockResolvedValue([]);
      mockPrismaService.mailTemplate.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, undefined);

      expect(mockPrismaService.mailTemplate.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { createdAt: 'desc' },
        skip: undefined,
        take: undefined,
      });
    });

    it('should handle type filter branch', async () => {
      mockPrismaService.mailTemplate.findMany.mockResolvedValue([]);
      mockPrismaService.mailTemplate.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { type: 'some-type' } as any,
      });

      expect(mockPrismaService.mailTemplate.findMany).toHaveBeenCalled();
    });
  });

  describe('findByNameAndOrganizationId', () => {
    it('should return a mail template when found', async () => {
      const name = '予約確認メール';
      const prismaMailTemplate = {
        id: 'template-123',
        name,
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.mailTemplate.findFirst.mockResolvedValue(prismaMailTemplate);

      const result = await repository.findByNameAndOrganizationId(name, mockOrganizationId);

      expect(mockPrismaService.mailTemplate.findFirst).toHaveBeenCalledWith({
        where: {
          name,
          organizationId: mockOrganizationId,
        },
      });
      expect(result).not.toBeNull();
      expect(result?.name).toBe(name);
    });

    it('should return null when not found', async () => {
      mockPrismaService.mailTemplate.findFirst.mockResolvedValue(null);

      const result = await repository.findByNameAndOrganizationId('missing', mockOrganizationId);

      expect(result).toBeNull();
    });
  });

  describe('findAllByStoreId', () => {
    it('should return mail templates with pagination and filter', async () => {
      const prismaMailTemplates = [
        {
          id: 'template-1',
          name: '予約確認メール',
          titleTemplate: 'タイトル1',
          bodyTemplate: '本文1',
          organizationId: mockOrganizationId,
          storeId: mockStoreId,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockResolvedValue([prismaMailTemplates, 1]);

      const result = await repository.findAllByStoreId(mockStoreId, {
        skip: 0,
        take: 10,
        filter: { name: '予約' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should handle q filter', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByStoreId(mockStoreId, {
        filter: { q: '検索' },
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should handle type filter branch', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByStoreId(mockStoreId, {
        filter: { type: 'some-type' } as any,
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByStoreId(mockStoreId, {
        orderBy: { name: 'asc' },
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should work with undefined params', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      await repository.findAllByStoreId(mockStoreId, undefined);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });
  });

  describe('findByNameAndStoreId', () => {
    it('should return a mail template when found', async () => {
      const name = '予約確認メール';
      const prismaMailTemplate = {
        id: 'template-123',
        name,
        titleTemplate: 'タイトル',
        bodyTemplate: '本文',
        organizationId: mockOrganizationId,
        storeId: mockStoreId,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.mailTemplate.findFirst.mockResolvedValue(prismaMailTemplate);

      const result = await repository.findByNameAndStoreId(name, mockStoreId);

      expect(mockPrismaService.mailTemplate.findFirst).toHaveBeenCalledWith({
        where: {
          name,
          storeId: mockStoreId,
        },
      });
      expect(result).not.toBeNull();
      expect(result?.name).toBe(name);
    });

    it('should return null when not found', async () => {
      mockPrismaService.mailTemplate.findFirst.mockResolvedValue(null);

      const result = await repository.findByNameAndStoreId('missing', mockStoreId);

      expect(result).toBeNull();
    });
  });
});
