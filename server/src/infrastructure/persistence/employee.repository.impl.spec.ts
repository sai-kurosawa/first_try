import { EmployeeRepositoryImpl } from './employee.repository.impl';
import { PrismaService } from './prisma.service';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';

describe('EmployeeRepositoryImpl', () => {
  let repository: EmployeeRepositoryImpl;
  let mockPrismaService: {
    employee: {
      create: jest.Mock;
      update: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      findMany: jest.Mock;
      count: jest.Mock;
      delete: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const mockOrganizationId = 'org-123';

  beforeEach(() => {
    mockPrismaService = {
      employee: {
        create: jest.fn(),
        update: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn().mockImplementation((promises) => Promise.all(promises)),
    };

    repository = new EmployeeRepositoryImpl(mockPrismaService as unknown as PrismaService);
  });

  describe('create', () => {
    it('should create new employee', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const prismaEmployee = {
        id: employee.id,
        name: employee.name.value,
        email: employee.email.value,
        password: employee.password.value,
        organizationId: employee.organizationId,
        isActive: employee.isActive,
        isOwner: employee.isOwner,
        createdAt: employee.createdAt,
        updatedAt: employee.updatedAt,
      };

      mockPrismaService.employee.create.mockResolvedValue(prismaEmployee);

      await repository.create(employee);

      expect(mockPrismaService.employee.create).toHaveBeenCalledWith({
        data: {
          id: employee.id,
          name: employee.name.value,
          email: employee.email.value,
          password: employee.password.value,
          organizationId: employee.organizationId,
          isActive: employee.isActive,
          isOwner: employee.isOwner,
          createdAt: employee.createdAt,
          updatedAt: employee.updatedAt,
        },
      });
    });

    it('should throw error when create fails', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const error = new Error('Database error');
      mockPrismaService.employee.create.mockRejectedValue(error);

      await expect(repository.create(employee)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when create fails', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const error = { message: 'String error' };
      mockPrismaService.employee.create.mockRejectedValue(error);

      await expect(repository.create(employee)).rejects.toEqual(error);
    });
  });

  describe('update', () => {
    it('should update existing employee', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const updatedPrismaEmployee = {
        id: employee.id,
        name: employee.name.value,
        email: employee.email.value,
        password: employee.password.value,
        organizationId: employee.organizationId,
        isActive: employee.isActive,
        isOwner: employee.isOwner,
        createdAt: employee.createdAt,
        updatedAt: employee.updatedAt,
      };

      mockPrismaService.employee.update.mockResolvedValue(updatedPrismaEmployee);

      await repository.update(employee);

      expect(mockPrismaService.employee.update).toHaveBeenCalledWith({
        where: { id: employee.id },
        data: {
          name: employee.name.value,
          email: employee.email.value,
          password: employee.password.value,
          isActive: employee.isActive,
          isOwner: employee.isOwner,
          updatedAt: employee.updatedAt,
        },
      });
    });

    it('should throw error when update fails', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const error = new Error('Database error');
      mockPrismaService.employee.update.mockRejectedValue(error);

      await expect(repository.update(employee)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when update fails', async () => {
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      const error = { message: 'String error' };
      mockPrismaService.employee.update.mockRejectedValue(error);

      await expect(repository.update(employee)).rejects.toEqual(error);
    });
  });

  describe('findById', () => {
    it('should find employee by id', async () => {
      const employeeId = 'employee-id-123';
      const prismaEmployee = {
        id: employeeId,
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed-password',
        organizationId: mockOrganizationId,
        isActive: true,
        isOwner: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.employee.findUnique.mockResolvedValue(prismaEmployee);

      const result = await repository.findById(employeeId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(employeeId);
      expect(result?.email.value).toBe('test@example.com');
      expect(mockPrismaService.employee.findUnique).toHaveBeenCalledWith({
        where: { id: employeeId },
      });
    });

    it('should return null if employee not found', async () => {
      mockPrismaService.employee.findUnique.mockResolvedValue(null);

      const result = await repository.findById('non-existent-id');

      expect(result).toBeNull();
    });

    it('should throw error when findById fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.employee.findUnique.mockRejectedValue(error);

      await expect(repository.findById('employee-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findById fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.employee.findUnique.mockRejectedValue(error);

      await expect(repository.findById('employee-123')).rejects.toEqual(error);
    });
  });

  describe('findByIdWithStores', () => {
    it('should find employee with stores by id', async () => {
      const employeeId = 'employee-id-123';
      const prismaEmployee = {
        id: employeeId,
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed-password',
        organizationId: mockOrganizationId,
        isActive: true,
        isOwner: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        stores: [
          {
            id: 'es-1',
            employeeId,
            storeId: 'store-1',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: 'es-2',
            employeeId,
            storeId: 'store-2',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
      };

      mockPrismaService.employee.findUnique.mockResolvedValue(prismaEmployee);

      const result = await repository.findByIdWithStores(employeeId);

      expect(result).toBeDefined();
      expect(result?.employee.id).toBe(employeeId);
      expect(result?.storeIds).toEqual(['store-1', 'store-2']);
      expect(mockPrismaService.employee.findUnique).toHaveBeenCalledWith({
        where: { id: employeeId },
        include: { stores: true },
      });
    });

    it('should return null if employee not found', async () => {
      mockPrismaService.employee.findUnique.mockResolvedValue(null);

      const result = await repository.findByIdWithStores('non-existent-id');

      expect(result).toBeNull();
    });

    it('should throw error when findByIdWithStores fails', async () => {
      const error = new Error('Database error');
      mockPrismaService.employee.findUnique.mockRejectedValue(error);

      await expect(repository.findByIdWithStores('employee-123')).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when findByIdWithStores fails', async () => {
      const error = { message: 'String error' };
      mockPrismaService.employee.findUnique.mockRejectedValue(error);

      await expect(repository.findByIdWithStores('employee-123')).rejects.toEqual(error);
    });
  });

  describe('findByEmail', () => {
    it('should find employee by email and organizationId', async () => {
      const email = Email.create('test@example.com');
      const prismaEmployee = {
        id: 'employee-id-123',
        name: 'Test User',
        email: email.value,
        password: 'hashed-password',
        organizationId: mockOrganizationId,
        isActive: true,
        isOwner: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.employee.findFirst.mockResolvedValue(prismaEmployee);

      const result = await repository.findByEmail(email, mockOrganizationId);

      expect(result).toBeDefined();
      expect(result?.email.value).toBe(email.value);
      expect(mockPrismaService.employee.findFirst).toHaveBeenCalledWith({
        where: {
          email: email.value,
          organizationId: mockOrganizationId,
        },
      });
    });

    it('should return null if employee not found', async () => {
      const email = Email.create('nonexistent@example.com');
      mockPrismaService.employee.findFirst.mockResolvedValue(null);

      const result = await repository.findByEmail(email, mockOrganizationId);

      expect(result).toBeNull();
    });

    it('should throw error when findByEmail fails', async () => {
      const email = Email.create('test@example.com');
      const error = new Error('Database error');
      mockPrismaService.employee.findFirst.mockRejectedValue(error);

      await expect(repository.findByEmail(email, mockOrganizationId)).rejects.toThrow(
        'Database error',
      );
    });

    it('should handle non-Error objects when findByEmail fails', async () => {
      const email = Email.create('test@example.com');
      const error = { message: 'String error' };
      mockPrismaService.employee.findFirst.mockRejectedValue(error);

      await expect(repository.findByEmail(email, mockOrganizationId)).rejects.toEqual(error);
    });
  });

  describe('findAllByOrganizationId', () => {
    it('should find employees with pagination and filter', async () => {
      const prismaEmployees = [
        {
          id: 'employee-1',
          name: 'Test User 1',
          email: 'test1@example.com',
          password: 'hashed-password-1',
          organizationId: mockOrganizationId,
          isActive: true,
          isOwner: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.employee.findMany.mockResolvedValue(prismaEmployees);
      mockPrismaService.employee.count.mockResolvedValue(1);

      const result = await repository.findAllByOrganizationId(mockOrganizationId, {
        skip: 0,
        take: 10,
        filter: { name: 'Test' },
      });

      expect(result[0]).toHaveLength(1);
      expect(result[1]).toBe(1);
      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          name: { contains: 'Test' },
        },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should find employees with email filter', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { email: 'test@example.com' },
      });

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            email: { contains: 'test@example.com' },
          }),
        }),
      );
    });

    it('should allow custom orderBy', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        orderBy: { name: 'asc' },
      });

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should work with undefined params', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, undefined);

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { createdAt: 'desc' },
        skip: undefined,
        take: undefined,
      });
    });

    it('should find employees with generic search query q', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { q: 'search-term' },
      });

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: [{ name: { contains: 'search-term' } }, { email: { contains: 'search-term' } }],
          }),
        }),
      );
    });

    it('should find employees with isActive filter', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationId(mockOrganizationId, {
        filter: { isActive: true },
      });

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
          }),
        }),
      );
    });
  });

  describe('findAllByOrganizationIdWithStores', () => {
    it('should find employees with stores using pagination', async () => {
      const prismaEmployees = [
        {
          id: 'employee-1',
          name: 'Test User 1',
          email: 'test1@example.com',
          password: 'hashed-password-1',
          organizationId: mockOrganizationId,
          isActive: true,
          isOwner: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          stores: [
            {
              id: 'es-1',
              employeeId: 'employee-1',
              storeId: 'store-1',
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            {
              id: 'es-2',
              employeeId: 'employee-1',
              storeId: 'store-2',
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
        },
      ];

      mockPrismaService.employee.findMany.mockResolvedValue(prismaEmployees);
      mockPrismaService.employee.count.mockResolvedValue(1);

      const [employees, total] = await repository.findAllByOrganizationIdWithStores(
        mockOrganizationId,
        {
          skip: 0,
          take: 10,
          filter: { name: 'Test' },
        },
      );

      expect(employees).toHaveLength(1);
      expect(total).toBe(1);
      expect(employees[0].employee.id).toBe('employee-1');
      expect(employees[0].storeIds).toEqual(['store-1', 'store-2']);
      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith({
        where: {
          organizationId: mockOrganizationId,
          name: { contains: 'Test' },
        },
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { stores: true },
      });
    });

    it('should work with custom orderBy', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationIdWithStores(mockOrganizationId, {
        orderBy: { name: 'asc' },
      });

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { name: 'asc' },
        }),
      );
    });

    it('should work with undefined params', async () => {
      mockPrismaService.employee.findMany.mockResolvedValue([]);
      mockPrismaService.employee.count.mockResolvedValue(0);

      await repository.findAllByOrganizationIdWithStores(mockOrganizationId, undefined);

      expect(mockPrismaService.employee.findMany).toHaveBeenCalledWith({
        where: { organizationId: mockOrganizationId },
        orderBy: { createdAt: 'desc' },
        skip: undefined,
        take: undefined,
        include: { stores: true },
      });
    });
  });

  describe('findAllWithStores', () => {
    it('should find all employees with stores for organization', async () => {
      const prismaEmployees = [
        {
          id: 'employee-1',
          name: 'Test User 1',
          email: 'test1@example.com',
          password: 'hashed-password-1',
          organizationId: mockOrganizationId,
          isActive: true,
          isOwner: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          stores: [
            {
              id: 'es-1',
              employeeId: 'employee-1',
              storeId: 'store-1',
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ],
        },
      ];

      mockPrismaService.employee.findMany.mockResolvedValue(prismaEmployees);

      const result = await repository.findAllWithStores(mockOrganizationId);

      expect(result).toHaveLength(1);
      expect(result[0].employee.id).toBe('employee-1');
      expect(result[0].storeIds).toEqual(['store-1']);
    });
  });

  describe('delete', () => {
    it('should delete employee by id', async () => {
      const employeeId = 'employee-id-123';

      mockPrismaService.employee.delete.mockResolvedValue({ id: employeeId });

      await repository.delete(employeeId);

      expect(mockPrismaService.employee.delete).toHaveBeenCalledWith({
        where: { id: employeeId },
      });
    });

    it('should throw error when delete fails', async () => {
      const employeeId = 'employee-id-123';
      const error = new Error('Database error');
      mockPrismaService.employee.delete.mockRejectedValue(error);

      await expect(repository.delete(employeeId)).rejects.toThrow('Database error');
    });

    it('should handle non-Error objects when delete fails', async () => {
      const employeeId = 'employee-id-123';
      const error = { message: 'String error' };
      mockPrismaService.employee.delete.mockRejectedValue(error);

      await expect(repository.delete(employeeId)).rejects.toEqual(error);
    });
  });
});
