import { Test, TestingModule } from '@nestjs/testing';
import { GetEmployeesUseCase } from './get-employees.usecase';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';

describe('GetEmployeesUseCase', () => {
  let useCase: GetEmployeesUseCase;
  let repository: jest.Mocked<EmployeeRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    const mockRepository: Partial<EmployeeRepository> = {
      findAllByOrganizationId: jest.fn(),
      findAllByOrganizationIdWithStores: jest.fn(),
      findByIdWithStores: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [GetEmployeesUseCase, { provide: EMPLOYEE_REPOSITORY, useValue: mockRepository }],
    }).compile();

    useCase = module.get<GetEmployeesUseCase>(GetEmployeesUseCase);
    repository = module.get(EMPLOYEE_REPOSITORY);
  });

  it('should return paginated employees with stores for organization', async () => {
    const employee1 = Employee.create({
      name: EmployeeName.create('John Doe'),
      email: Email.create('john@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    const employee2 = Employee.create({
      name: EmployeeName.create('Jane Doe'),
      email: Email.create('jane@example.com'),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    repository.findAllByOrganizationIdWithStores.mockResolvedValue([
      [
        { employee: employee1, storeIds: ['store-1'] },
        { employee: employee2, storeIds: ['store-1', 'store-2'] },
      ],
      2,
    ]);

    const result = await useCase.execute(mockOrganizationId);

    expect(repository.findAllByOrganizationIdWithStores).toHaveBeenCalledWith(
      mockOrganizationId,
      undefined,
    );
    expect(result.items).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.items[0].id).toBe(employee1.id);
    expect(result.items[0].storeIds).toEqual(['store-1']);
    expect(result.items[1].id).toBe(employee2.id);
    expect(result.items[1].storeIds).toEqual(['store-1', 'store-2']);
  });

  it('should return empty result when no employees found', async () => {
    repository.findAllByOrganizationIdWithStores.mockResolvedValue([[], 0]);

    const result = await useCase.execute(mockOrganizationId);

    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });
});
