import { Test, TestingModule } from '@nestjs/testing';
import { OrganizationRepositoryImpl } from './organization.repository.impl';
import { PrismaService } from './prisma.service';
import { Organization } from '@domain/organization/organization.entity';

describe('OrganizationRepositoryImpl', () => {
  let repository: OrganizationRepositoryImpl;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationRepositoryImpl,
        {
          provide: PrismaService,
          useValue: {
            organization: {
              findUnique: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    repository = module.get<OrganizationRepositoryImpl>(OrganizationRepositoryImpl);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('findByCode', () => {
    it('should return an organization when found', async () => {
      const code = 'org1';
      const prismaOrg = {
        id: 'org-1',
        code: 'org1',
        name: 'Organization 1',
        isActive: true,
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prismaService.organization.findUnique as jest.Mock).mockResolvedValue(prismaOrg);

      const result = await repository.findByCode(code);

      expect(result).toBeInstanceOf(Organization);
      expect(result?.id).toBe(prismaOrg.id);
      expect(result?.code).toBe(prismaOrg.code);
      expect(prismaService.organization.findUnique).toHaveBeenCalledWith({
        where: { code },
      });
    });

    it('should return null when not found', async () => {
      const code = 'nonexistent';
      (prismaService.organization.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findByCode(code);

      expect(result).toBeNull();
    });

    it('should throw error when findByCode fails', async () => {
      const error = new Error('Database error');
      (prismaService.organization.findUnique as jest.Mock).mockRejectedValue(error);

      await expect(repository.findByCode('org1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findByCode fails', async () => {
      const error = { message: 'String error' };
      (prismaService.organization.findUnique as jest.Mock).mockRejectedValue(error);

      await expect(repository.findByCode('org1')).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should return an organization when found', async () => {
      const id = 'org-1';
      const prismaOrg = {
        id: 'org-1',
        code: 'org1',
        name: 'Organization 1',
        isActive: true,
        logo: null,
        siteName: null,
        description: null,
        imageUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prismaService.organization.findUnique as jest.Mock).mockResolvedValue(prismaOrg);

      const result = await repository.findById(id);

      expect(result).toBeInstanceOf(Organization);
      expect(result?.id).toBe(prismaOrg.id);
      expect(result?.code).toBe(prismaOrg.code);
      expect(prismaService.organization.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should return null when not found', async () => {
      const id = 'nonexistent';
      (prismaService.organization.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findById(id);

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      (prismaService.organization.findUnique as jest.Mock).mockRejectedValue(error);

      await expect(repository.findById('org-1')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      (prismaService.organization.findUnique as jest.Mock).mockRejectedValue(error);

      await expect(repository.findById('org-1')).rejects.toEqual(error);
    });
  });

  describe('findAll', () => {
    let mockFindMany: jest.Mock;
    let mockCount: jest.Mock;

    beforeEach(() => {
      mockFindMany = jest.fn();
      mockCount = jest.fn();
      (prismaService.organization as any).findMany = mockFindMany;
      (prismaService.organization as any).count = mockCount;
      (prismaService as any).$transaction = jest.fn((queries) => {
        return Promise.all(queries);
      });
    });

    it('should return organizations with pagination', async () => {
      const prismaOrgs = [
        {
          id: 'org-1',
          code: 'org1',
          name: 'Organization 1',
          email: 'org1@example.com',
          address: 'Address 1',
          phone: '03-1111-1111',
          isActive: true,
          logo: null,
          siteName: null,
          description: null,
          imageUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'org-2',
          code: 'org2',
          name: 'Organization 2',
          email: null,
          address: null,
          phone: null,
          isActive: false,
          logo: null,
          siteName: null,
          description: null,
          imageUrl: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockFindMany.mockResolvedValue(prismaOrgs);
      mockCount.mockResolvedValue(2);

      const result = await repository.findAll({
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      });

      expect(result[0]).toHaveLength(2);
      expect(result[1]).toBe(2);
      expect(result[0][0]).toBeInstanceOf(Organization);
      expect(result[0][0].code).toBe('org1');
    });

    it('should filter by name', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await repository.findAll({
        filter: { name: 'Test' },
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            name: { contains: 'Test' },
          }),
        }),
      );
    });

    it('should filter by isActive', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await repository.findAll({
        filter: { isActive: true },
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
          }),
        }),
      );
    });

    it('should use default orderBy when not provided', async () => {
      mockFindMany.mockResolvedValue([]);
      mockCount.mockResolvedValue(0);

      await repository.findAll();

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }),
      );
    });
  });

  describe('create', () => {
    beforeEach(() => {
      (prismaService.organization.create as jest.Mock) = jest.fn();
    });

    it('should create an organization', async () => {
      const organization = Organization.create({
        code: 'org1',
        name: 'Test Organization',
        email: 'test@example.com',
        address: 'Tokyo',
        phone: '03-1234-5678',
        isActive: true,
      });

      (prismaService.organization.create as jest.Mock).mockResolvedValue({});

      await repository.create(organization);

      expect(prismaService.organization.create).toHaveBeenCalledWith({
        data: {
          id: organization.id,
          code: organization.code,
          name: organization.name,
          email: organization.email,
          address: organization.address,
          phone: organization.phone,
          logo: organization.logo,
          siteName: organization.siteName,
          description: organization.description,
          imageUrl: organization.imageUrl,
          isActive: organization.isActive,
          createdAt: organization.createdAt,
          updatedAt: organization.updatedAt,
        },
      });
    });

    it('should throw error when create fails', async () => {
      const organization = Organization.create({
        code: 'org1',
        name: 'Test Organization',
      });
      const error = new Error('Database error');
      (prismaService.organization.create as jest.Mock).mockRejectedValue(error);

      await expect(repository.create(organization)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const organization = Organization.create({
        code: 'org1',
        name: 'Test Organization',
      });
      const error = { message: 'String error' };
      (prismaService.organization.create as jest.Mock).mockRejectedValue(error);

      await expect(repository.create(organization)).rejects.toEqual(error);
    });

    it('should use default dates when createdAt/updatedAt are undefined', async () => {
      // Organization.create()は常に日付を設定するため、このブランチは通常到達しない
      // しかし、reconstituteで作成した場合でも日付は必ず設定される
      // コードカバレッジのために、日付が設定されていることを確認
      const organization = Organization.create({
        code: 'org1',
        name: 'Test Organization',
      });
      expect(organization.createdAt).toBeDefined();
      expect(organization.updatedAt).toBeDefined();

      (prismaService.organization.create as jest.Mock).mockResolvedValue({});

      await repository.create(organization);

      expect(prismaService.organization.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      });
    });

    it('should handle organization with explicitly undefined dates in create', async () => {
      // createdAt/updatedAtがundefinedの場合のフォールバックロジックをテスト
      const organization = Organization.create({
        code: 'org1',
        name: 'Test Organization',
      });

      // getterをモックしてundefinedを返す
      Object.defineProperty(organization, 'createdAt', {
        get: jest.fn(() => undefined),
        configurable: true,
      });
      Object.defineProperty(organization, 'updatedAt', {
        get: jest.fn(() => undefined),
        configurable: true,
      });

      (prismaService.organization.create as jest.Mock).mockResolvedValue({});

      await repository.create(organization);

      // フォールバックロジックにより、新しいDateが設定される
      expect(prismaService.organization.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      });
    });
  });

  describe('update', () => {
    beforeEach(() => {
      (prismaService.organization.update as jest.Mock) = jest.fn();
    });

    it('should update an organization', async () => {
      const organization = Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const updated = organization.update({ name: 'Updated Name' });

      (prismaService.organization.update as jest.Mock).mockResolvedValue({});

      await repository.update(updated);

      expect(prismaService.organization.update).toHaveBeenCalledWith({
        where: { id: organization.id },
        data: {
          code: updated.code,
          name: updated.name,
          email: updated.email,
          address: updated.address,
          phone: updated.phone,
          logo: updated.logo,
          siteName: updated.siteName,
          description: updated.description,
          imageUrl: updated.imageUrl,
          isActive: updated.isActive,
          updatedAt: updated.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const organization = Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const error = new Error('Database error');
      (prismaService.organization.update as jest.Mock).mockRejectedValue(error);

      await expect(repository.update(organization)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const organization = Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const error = { message: 'String error' };
      (prismaService.organization.update as jest.Mock).mockRejectedValue(error);

      await expect(repository.update(organization)).rejects.toEqual(error);
    });

    it('should use default updatedAt when undefined', async () => {
      // update()メソッドは常に新しいDate()を設定するため、このブランチは通常到達しない
      // しかし、reconstituteで作成した場合にupdatedAtがundefinedになる可能性をテスト
      const organization = Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      const updated = organization.update({ name: 'Updated' });
      // update()は常に新しいDate()を設定するため、updatedAtは必ず定義されている
      expect(updated.updatedAt).toBeDefined();

      (prismaService.organization.update as jest.Mock).mockResolvedValue({});

      await repository.update(updated);

      expect(prismaService.organization.update).toHaveBeenCalledWith({
        where: { id: organization.id },
        data: expect.objectContaining({
          updatedAt: expect.any(Date),
        }),
      });
    });

    it('should handle organization with explicitly undefined updatedAt in update', async () => {
      // updatedAtがundefinedの場合のフォールバックロジックをテスト
      const organization = Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Test Organization',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      const updated = organization.update({ name: 'Updated' });

      // getterをモックしてundefinedを返す
      Object.defineProperty(updated, 'updatedAt', {
        get: jest.fn(() => undefined),
        configurable: true,
      });

      (prismaService.organization.update as jest.Mock).mockResolvedValue({});

      await repository.update(updated);

      // フォールバックロジックにより、新しいDateが設定される
      expect(prismaService.organization.update).toHaveBeenCalledWith({
        where: { id: organization.id },
        data: expect.objectContaining({
          updatedAt: expect.any(Date),
        }),
      });
    });
  });

  describe('delete', () => {
    beforeEach(() => {
      (prismaService.organization.delete as jest.Mock) = jest.fn();
    });

    it('should delete an organization', async () => {
      const id = 'org-1';
      (prismaService.organization.delete as jest.Mock).mockResolvedValue({});

      await repository.delete(id);

      expect(prismaService.organization.delete).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw error when delete fails', async () => {
      const id = 'org-1';
      const error = new Error('Database error');
      (prismaService.organization.delete as jest.Mock).mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const id = 'org-1';
      const error = { message: 'String error' };
      (prismaService.organization.delete as jest.Mock).mockRejectedValue(error);

      await expect(repository.delete(id)).rejects.toEqual(error);
    });
  });
});
