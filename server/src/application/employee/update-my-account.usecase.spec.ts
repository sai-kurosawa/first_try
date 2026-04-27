import { Test, TestingModule } from '@nestjs/testing';
import { UpdateMyAccountUseCase } from './update-my-account.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';

describe('UpdateMyAccountUseCase', () => {
  let useCase: UpdateMyAccountUseCase;
  let repository: jest.Mocked<EmployeeRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findByIdWithStores: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateMyAccountUseCase,
        { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository },
      ],
    }).compile();

    useCase = module.get<UpdateMyAccountUseCase>(UpdateMyAccountUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
  });

  it('should update my account with name only', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { name: 'Jane Doe' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: ['store-1'] });
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(repository.findByIdWithStores).toHaveBeenCalledWith(employee.id);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.storeIds).toEqual(['store-1']);
  });

  it('should update my account with email only', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { email: 'newemail@example.com' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.findByEmail.mockResolvedValue(null); // Email not taken
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(repository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ value: dto.email }),
      mockOrganizationId,
    );
    expect(repository.update).toHaveBeenCalled();
    expect(result.email).toBe(dto.email);
  });

  it('should update my account with password only', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { password: 'newpass123' };
    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.id).toBe(employee.id);
    expect(repository.update).toHaveBeenCalled();
  });

  it('should update my account with all fields', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = {
      name: 'Jane Doe',
      email: 'newemail@example.com',
      password: 'newpass123',
    };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: ['store-1', 'store-2'] });
    repository.findByEmail.mockResolvedValue(null); // Email not taken
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.name).toBe(dto.name);
    expect(result.email).toBe(dto.email);
    expect(result.storeIds).toEqual(['store-1', 'store-2']);
    expect(repository.update).toHaveBeenCalled();
  });

  it('should throw NotFoundException when employee not found', async () => {
    repository.findByIdWithStores.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', {}, mockOrganizationId)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when employee belongs to different organization', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: 'other-org',
    });

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });

    await expect(useCase.execute(employee.id, {}, mockOrganizationId)).rejects.toThrow(
      ForbiddenException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw ConflictException when email is already taken by another employee', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const otherEmployee = Employee.create({
      name: EmployeeName.create('Other User'),
      email: Email.create('other@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { email: 'other@example.com' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.findByEmail.mockResolvedValue(otherEmployee);

    await expect(useCase.execute(employee.id, dto, mockOrganizationId)).rejects.toThrow(
      ConflictException,
    );
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should allow updating email to same email', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { email: 'john@example.com' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.findByEmail.mockResolvedValue(employee); // Same employee
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.email).toBe(dto.email);
    expect(repository.update).toHaveBeenCalled();
  });

  it('should preserve storeIds when updating account', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { name: 'Jane Doe' };
    const currentStoreIds = ['store-1', 'store-2', 'store-3'];

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: currentStoreIds });
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.storeIds).toEqual(currentStoreIds);
    expect(result.name).toBe(dto.name);
  });

  it('should preserve isOwner when updating account', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
      isOwner: true,
    });

    const dto = { name: 'Jane Doe' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.isOwner).toBe(true);
  });
});
