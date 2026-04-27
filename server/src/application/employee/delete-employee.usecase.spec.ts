import { Test, TestingModule } from '@nestjs/testing';
import { DeleteEmployeeUseCase } from './delete-employee.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('DeleteEmployeeUseCase', () => {
  let useCase: DeleteEmployeeUseCase;
  let repository: jest.Mocked<EmployeeRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findById: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteEmployeeUseCase,
        { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository },
      ],
    }).compile();

    useCase = module.get<DeleteEmployeeUseCase>(DeleteEmployeeUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
  });

  it('should delete an employee', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    repository.findById.mockResolvedValue(employee);
    repository.delete.mockResolvedValue(undefined);

    await useCase.execute(employee.id, mockOrganizationId);

    expect(repository.findById).toHaveBeenCalledWith(employee.id);
    expect(repository.delete).toHaveBeenCalledWith(employee.id);
  });

  it('should throw NotFoundException when employee not found', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', mockOrganizationId)).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.delete).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when employee belongs to different organization', async () => {
    const employee = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: 'other-org',
    });

    repository.findById.mockResolvedValue(employee);

    await expect(useCase.execute(employee.id, mockOrganizationId)).rejects.toThrow(
      ForbiddenException,
    );
    expect(repository.delete).not.toHaveBeenCalled();
  });
});
