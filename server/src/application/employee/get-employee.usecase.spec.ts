import { Test, TestingModule } from '@nestjs/testing';
import { GetEmployeeUseCase } from './get-employee.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('GetEmployeeUseCase', () => {
  let useCase: GetEmployeeUseCase;
  let repository: jest.Mocked<EmployeeRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findById: jest.fn(),
      findByIdWithStores: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [GetEmployeeUseCase, { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository }],
    }).compile();

    useCase = module.get<GetEmployeeUseCase>(GetEmployeeUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
  });

  it('should return an employee with stores', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    repository.findByIdWithStores.mockResolvedValue({
      employee,
      storeIds: ['store-1', 'store-2'],
    });

    const result = await useCase.execute(employee.id, mockOrganizationId);

    expect(result.id).toBe(employee.id);
    expect(result.name).toBe(employee.name.value);
    expect(result.email).toBe(employee.email.value);
    expect(result.storeIds).toEqual(['store-1', 'store-2']);
  });

  it('should throw NotFoundException when employee not found', async () => {
    repository.findByIdWithStores.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', mockOrganizationId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when employee belongs to different organization', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: 'other-org',
    });

    repository.findByIdWithStores.mockResolvedValue({ employee, storeIds: [] });

    await expect(useCase.execute(employee.id, mockOrganizationId)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
