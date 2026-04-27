import { Test, TestingModule } from '@nestjs/testing';
import { CreateEmployeeUseCase } from './create-employee.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { ConflictException } from '@nestjs/common';
import { EMPLOYEE_STORE_REPOSITORY, EmployeeStoreRepository } from '../../domain/employee-store';

describe('CreateEmployeeUseCase', () => {
  let useCase: CreateEmployeeUseCase;
  let repository: jest.Mocked<EmployeeRepository>;
  let employeeStoreRepository: jest.Mocked<EmployeeStoreRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };

    const mockEmployeeStoreRepository: Partial<EmployeeStoreRepository> = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateEmployeeUseCase,
        { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository },
        { provide: EMPLOYEE_STORE_REPOSITORY, useValue: mockEmployeeStoreRepository },
      ],
    }).compile();

    useCase = module.get<CreateEmployeeUseCase>(CreateEmployeeUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
    employeeStoreRepository = module.get(EMPLOYEE_STORE_REPOSITORY);
  });

  it('should create an employee', async () => {
    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };

    repository.findByEmail.mockResolvedValue(null);
    repository.create.mockResolvedValue();

    const result = await useCase.execute(dto, mockOrganizationId);

    expect(repository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ value: dto.email }),
      mockOrganizationId,
    );
    expect(repository.create).toHaveBeenCalled();
    expect(result.name).toBe(dto.name);
    expect(result.email).toBe(dto.email);
    expect(result.organizationId).toBe(mockOrganizationId);
    expect(result.storeIds).toEqual([]);
  });

  it('should create an employee with store associations', async () => {
    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      storeIds: ['store-1', 'store-2'],
    };

    repository.findByEmail.mockResolvedValue(null);
    repository.create.mockResolvedValue();
    employeeStoreRepository.create.mockResolvedValue();

    const result = await useCase.execute(dto, mockOrganizationId);

    expect(repository.create).toHaveBeenCalled();
    expect(employeeStoreRepository.create).toHaveBeenCalledTimes(2);
    expect(result.storeIds).toEqual(['store-1', 'store-2']);
  });

  it('should throw ConflictException when employee with same email exists', async () => {
    const dto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    };

    const existingEmployee = Employee.create({
      name: EmployeeName.create('Existing User'),
      email: Email.create(dto.email),
      password: await Password.create('oldpassword'),
      organizationId: mockOrganizationId,
    });

    repository.findByEmail.mockResolvedValue(existingEmployee);

    await expect(useCase.execute(dto, mockOrganizationId)).rejects.toThrow(ConflictException);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
