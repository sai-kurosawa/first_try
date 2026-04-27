import { RegisterEmployeeUseCase } from './register-user.usecase';
import { EmployeeRepository } from '@domain/employee/employee.repository';
import { OrganizationRepository } from '@domain/organization/organization.repository';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
// import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Organization } from '@domain/organization/organization.entity';

describe('RegisterEmployeeUseCase', () => {
  let useCase: RegisterEmployeeUseCase;
  let employeeRepository: jest.Mocked<EmployeeRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  const mockOrganizationCode = 'org-123';
  const mockOrganizationId = 'org-id-123';

  beforeEach(() => {
    employeeRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findByIdWithStores: jest.fn(),
      findByEmail: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllWithStores: jest.fn(),
      delete: jest.fn(),
    } as any;

    organizationRepository = {
      findByCode: jest.fn(),
      findById: jest.fn(),
    } as any;

    useCase = new RegisterEmployeeUseCase(employeeRepository, organizationRepository);

    organizationRepository.findByCode.mockResolvedValue({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
    } as Organization);
  });

  it('should register a new user successfully', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    employeeRepository.findByEmail.mockResolvedValue(null);
    employeeRepository.create.mockResolvedValue();

    const result = await useCase.execute({
      name: 'Test User',
      email,
      password,
      organizationCode: mockOrganizationCode,
    });

    expect(result.id).toBeDefined();
    expect(result.email.value).toBe(email);
    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: email }),
      mockOrganizationId,
    );
    expect(employeeRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        _email: expect.any(Object),
        _password: expect.any(Object),
        _organizationId: mockOrganizationId,
      }),
    );
  });

  it('should throw error if organization not found', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute({
        name: 'Test User',
        email,
        password,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw error if email already exists in organization', async () => {
    const email = 'existing@example.com';
    const password = 'password123';

    const existingEmployee = {
      id: 'existing-id',
      email: Email.create(email),
      password: await Password.create('somepassword'),
      organizationId: mockOrganizationId,
    } as Employee;

    employeeRepository.findByEmail.mockResolvedValue(existingEmployee);

    await expect(
      useCase.execute({
        name: 'Test User',
        email,
        password,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow('Email already registered');

    expect(employeeRepository.create).not.toHaveBeenCalled();
  });

  it('should throw error for invalid email', async () => {
    const email = 'invalid-email';
    const password = 'password123';

    await expect(
      useCase.execute({
        name: 'Test User',
        email,
        password,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow('Invalid email format');

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(employeeRepository.create).not.toHaveBeenCalled();
  });

  it('should throw error for weak password', async () => {
    const email = 'test@example.com';
    const password = '123'; // Too short

    await expect(
      useCase.execute({
        name: 'Test User',
        email,
        password,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow('Password must be at least 8 characters');

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(employeeRepository.create).not.toHaveBeenCalled();
  });

  it('should normalize email before checking existence', async () => {
    const email = 'Test@Example.COM';
    const password = 'password123';

    employeeRepository.findByEmail.mockResolvedValue(null);
    employeeRepository.create.mockResolvedValue();

    await useCase.execute({
      name: 'Test User',
      email,
      password,
      organizationCode: mockOrganizationCode,
    });

    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: 'test@example.com' }),
      mockOrganizationId,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    organizationRepository.findByCode.mockResolvedValue({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
    } as Organization);

    await expect(
      useCase.execute({
        name: 'Test User',
        email,
        password,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow(ForbiddenException);

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(employeeRepository.create).not.toHaveBeenCalled();
  });
});
