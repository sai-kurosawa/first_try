import { Test, TestingModule } from '@nestjs/testing';
import { UpdateEmployeeUseCase } from './update-employee.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { EMPLOYEE_STORE_REPOSITORY, EmployeeStoreRepository } from '../../domain/employee-store';

describe('UpdateEmployeeUseCase', () => {
  let useCase: UpdateEmployeeUseCase;
  let repository: jest.Mocked<EmployeeRepository>;
  let employeeStoreRepository: jest.Mocked<EmployeeStoreRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findById: jest.fn(),
      findByIdWithStores: jest.fn(),
      findByEmail: jest.fn(),
      update: jest.fn(),
    };

    const mockEmployeeStoreRepository: Partial<EmployeeStoreRepository> = {
      create: jest.fn(),
      deleteByEmployeeIdAndStoreId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateEmployeeUseCase,
        { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository },
        { provide: EMPLOYEE_STORE_REPOSITORY, useValue: mockEmployeeStoreRepository },
      ],
    }).compile();

    useCase = module.get<UpdateEmployeeUseCase>(UpdateEmployeeUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
    employeeStoreRepository = module.get(EMPLOYEE_STORE_REPOSITORY);
  });

  it('should update an employee', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { name: 'Jane Doe' };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(repository.findByIdWithStores).toHaveBeenCalledWith(employee.id);
    expect(repository.update).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.storeIds).toEqual([]);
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

  it('should update password when provided', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { password: 'newpass123' };
    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });
    repository.findByEmail.mockResolvedValue(employee);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.id).toBe(employee.id);
    expect(repository.update).toHaveBeenCalled();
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
    repository.findByEmail.mockResolvedValue(employee);
    repository.update.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(result.email).toBe(dto.email);
    expect(repository.update).toHaveBeenCalled();
  });

  it('should update store associations', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const dto = { storeIds: ['store-2', 'store-3'] };

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: ['store-1', 'store-2'] });
    repository.update.mockResolvedValue();
    employeeStoreRepository.create.mockResolvedValue();
    employeeStoreRepository.deleteByEmployeeIdAndStoreId.mockResolvedValue();

    const result = await useCase.execute(employee.id, dto, mockOrganizationId);

    expect(employeeStoreRepository.deleteByEmployeeIdAndStoreId).toHaveBeenCalledWith(
      employee.id,
      'store-1',
    );
    expect(employeeStoreRepository.create).toHaveBeenCalledTimes(1); // store-3 only
    expect(result.storeIds).toEqual(['store-2', 'store-3']);
  });
});
