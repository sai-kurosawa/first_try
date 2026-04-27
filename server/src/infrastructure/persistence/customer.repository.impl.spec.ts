import { CustomerRepositoryImpl } from './customer.repository.impl';
import { PrismaService } from './prisma.service';
import { Customer, CustomerStatus } from '../../domain/customer/customer.entity';

describe('CustomerRepositoryImpl', () => {
  let repository: CustomerRepositoryImpl;
  let mockPrismaService: {
    customer: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      count: jest.Mock;
    };
  };

  const mockOrganizationId = 'org-123';
  const mockStoreId = 'store-123';

  beforeEach(() => {
    mockPrismaService = {
      customer: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
    };

    repository = new CustomerRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('save', () => {
    it('should create a new customer when not exists', async () => {
      const customer = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
      });

      const prismaCustomer = {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        nameKana: null,
        gender: null,
        birthDate: null,
        status: 'NEW',
        storeId: customer.storeId,
        organizationId: customer.organizationId,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      };

      mockPrismaService.customer.findUnique.mockResolvedValue(null);
      mockPrismaService.customer.create.mockResolvedValue(prismaCustomer);

      const result = await repository.save(customer);

      expect(mockPrismaService.customer.findUnique).toHaveBeenCalledWith({
        where: { id: customer.id },
      });
      expect(mockPrismaService.customer.create).toHaveBeenCalledWith({
        data: {
          id: customer.id,
          createdAt: customer.createdAt,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          nameKana: undefined,
          gender: undefined,
          birthDate: undefined,
          status: CustomerStatus.NEW,
          storeId: customer.storeId,
          organizationId: customer.organizationId,
          updatedAt: customer.updatedAt,
        },
      });
      expect(result.id).toBe(customer.id);
      expect(result.name).toBe(customer.name);
      expect(result.email).toBe(customer.email);
      expect(result.status).toBe(CustomerStatus.NEW);
    });

    it('should create a new customer with profile fields', async () => {
      const birthDate = new Date('1990-01-15');
      const customer = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate,
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
      });

      const prismaCustomer = {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate,
        status: 'NEW',
        storeId: customer.storeId,
        organizationId: customer.organizationId,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      };

      mockPrismaService.customer.findUnique.mockResolvedValue(null);
      mockPrismaService.customer.create.mockResolvedValue(prismaCustomer);

      const result = await repository.save(customer);

      expect(result.nameKana).toBe('ヤマダタロウ');
      expect(result.gender).toBe('男性');
      expect(result.birthDate).toEqual(birthDate);
      expect(result.status).toBe(CustomerStatus.NEW);
    });

    it('should update an existing customer', async () => {
      const customer = Customer.create({
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
      });

      const existingPrismaCustomer = {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        nameKana: null,
        gender: null,
        birthDate: null,
        status: 'NEW',
        storeId: customer.storeId,
        organizationId: customer.organizationId,
        createdAt: customer.createdAt,
        updatedAt: customer.createdAt,
      };

      const updatedCustomer = Customer.reconstitute({
        ...{
          id: customer.id,
          name: '山田花子',
          email: customer.email,
          phone: customer.phone,
          status: CustomerStatus.ENROLLED,
          storeId: customer.storeId,
          organizationId: customer.organizationId,
          createdAt: customer.createdAt,
          updatedAt: new Date(),
        },
      });

      const updatedPrismaCustomer = {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        email: updatedCustomer.email,
        phone: updatedCustomer.phone,
        nameKana: null,
        gender: null,
        birthDate: null,
        status: 'ENROLLED',
        storeId: updatedCustomer.storeId,
        organizationId: updatedCustomer.organizationId,
        createdAt: updatedCustomer.createdAt,
        updatedAt: updatedCustomer.updatedAt,
      };

      mockPrismaService.customer.findUnique.mockResolvedValue(existingPrismaCustomer);
      mockPrismaService.customer.update.mockResolvedValue(updatedPrismaCustomer);

      const result = await repository.save(updatedCustomer);

      expect(mockPrismaService.customer.findUnique).toHaveBeenCalledWith({
        where: { id: customer.id },
      });
      expect(mockPrismaService.customer.update).toHaveBeenCalledWith({
        where: { id: customer.id },
        data: {
          name: updatedCustomer.name,
          email: updatedCustomer.email,
          phone: updatedCustomer.phone,
          nameKana: undefined,
          gender: undefined,
          birthDate: undefined,
          status: CustomerStatus.ENROLLED,
          storeId: updatedCustomer.storeId,
          organizationId: updatedCustomer.organizationId,
          updatedAt: updatedCustomer.updatedAt,
        },
      });
      expect(result.name).toBe('山田花子');
      expect(result.status).toBe(CustomerStatus.ENROLLED);
    });
  });

  describe('findById', () => {
    it('should find a customer by id', async () => {
      const id = 'customer-123';
      const prismaCustomer = {
        id,
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: '090-1234-5678',
        nameKana: 'ヤマダタロウ',
        gender: '男性',
        birthDate: new Date('1990-01-15'),
        status: 'ENROLLED',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.customer.findUnique.mockResolvedValue(prismaCustomer);

      const result = await repository.findById(id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(id);
      expect(result?.name).toBe('山田太郎');
      expect(result?.email).toBe('yamada@example.com');
      expect(result?.nameKana).toBe('ヤマダタロウ');
      expect(result?.gender).toBe('男性');
      expect(result?.birthDate).toEqual(new Date('1990-01-15'));
      expect(result?.status).toBe(CustomerStatus.ENROLLED);
      expect(mockPrismaService.customer.findUnique).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should find a customer by id with null optional fields', async () => {
      const id = 'customer-123';
      const prismaCustomer = {
        id,
        name: '山田太郎',
        email: 'yamada@example.com',
        phone: null,
        nameKana: null,
        gender: null,
        birthDate: null,
        status: 'NEW',
        storeId: null,
        organizationId: mockOrganizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.customer.findUnique.mockResolvedValue(prismaCustomer);

      const result = await repository.findById(id);

      expect(result).toBeDefined();
      expect(result?.id).toBe(id);
      expect(result?.phone).toBeUndefined();
      expect(result?.nameKana).toBeUndefined();
      expect(result?.gender).toBeUndefined();
      expect(result?.birthDate).toBeUndefined();
      expect(result?.status).toBe(CustomerStatus.NEW);
    });

    it('should return null if customer not found', async () => {
      mockPrismaService.customer.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should find a customer by email and organizationId', async () => {
      const email = 'yamada@example.com';
      const prismaCustomer = {
        id: 'customer-123',
        name: '山田太郎',
        email,
        phone: '090-1234-5678',
        nameKana: null,
        gender: null,
        birthDate: null,
        status: 'NEW',
        storeId: mockStoreId,
        organizationId: mockOrganizationId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.customer.findFirst.mockResolvedValue(prismaCustomer);

      const result = await repository.findByEmail(email, mockOrganizationId);

      expect(result).toBeDefined();
      expect(result?.email).toBe(email);
      expect(result?.organizationId).toBe(mockOrganizationId);
      expect(mockPrismaService.customer.findFirst).toHaveBeenCalledWith({
        where: { email, organizationId: mockOrganizationId },
      });
    });

    it('should return null if customer not found by email', async () => {
      mockPrismaService.customer.findFirst.mockResolvedValue(null);

      const result = await repository.findByEmail('nonexistent@example.com', mockOrganizationId);

      expect(result).toBeNull();
    });
  });

  describe('existsBannedByEmail', () => {
    it('should return true when a banned customer exists', async () => {
      mockPrismaService.customer.count.mockResolvedValue(1);

      const result = await repository.existsBannedByEmail('banned@example.com', mockOrganizationId);

      expect(result).toBe(true);
      expect(mockPrismaService.customer.count).toHaveBeenCalledWith({
        where: {
          email: 'banned@example.com',
          organizationId: mockOrganizationId,
          status: 'BANNED',
        },
      });
    });

    it('should return false when no banned customer exists', async () => {
      mockPrismaService.customer.count.mockResolvedValue(0);

      const result = await repository.existsBannedByEmail('user@example.com', mockOrganizationId);

      expect(result).toBe(false);
    });
  });
});
