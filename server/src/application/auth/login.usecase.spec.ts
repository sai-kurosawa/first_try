import { LoginUseCase } from './login.usecase';
import { EmployeeRepository } from '@domain/employee/employee.repository';
import { OrganizationRepository } from '@domain/organization/organization.repository';
import { JwtService } from '@nestjs/jwt';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Organization } from '@domain/organization/organization.entity';

describe('LoginUseCase', () => {
  let useCase: LoginUseCase;
  let employeeRepository: jest.Mocked<EmployeeRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let jwtService: jest.Mocked<JwtService>;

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

    jwtService = {
      sign: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    useCase = new LoginUseCase(employeeRepository, organizationRepository, jwtService);

    organizationRepository.findByCode.mockResolvedValue({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
    } as Organization);
  });

  it('should login successfully with valid credentials', async () => {
    const email = 'test@example.com';
    const plainPassword = 'password123';
    const password = await Password.create(plainPassword);
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email),
      password,
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    jwtService.sign.mockReturnValue('mock-jwt-token');

    const result = await useCase.execute({
      email,
      password: plainPassword,
      organizationCode: mockOrganizationCode,
    });

    expect(result.accessToken).toBe('mock-jwt-token');
    expect(result.employeeId).toBe(employee.id);
    expect(result.email).toBe(email);
    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: email }),
      mockOrganizationId,
    );
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: employee.id,
      email: email,
      organizationId: mockOrganizationId,
    });
  });

  it('should throw error if organization not found', async () => {
    const email = 'test@example.com';
    const password = 'password123';

    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute({ email, password, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw error for non-existent email', async () => {
    const email = 'nonexistent@example.com';
    const password = 'password123';

    employeeRepository.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({ email, password, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow('Invalid credentials');

    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('should throw error for incorrect password', async () => {
    const email = 'test@example.com';
    const correctPassword = 'password123';
    const incorrectPassword = 'wrongpassword';
    const password = await Password.create(correctPassword);
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email),
      password,
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);

    await expect(
      useCase.execute({
        email,
        password: incorrectPassword,
        organizationCode: mockOrganizationCode,
      }),
    ).rejects.toThrow('Invalid credentials');

    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('should normalize email before lookup', async () => {
    const email = 'Test@Example.COM';
    const plainPassword = 'password123';
    const password = await Password.create(plainPassword);
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email.toLowerCase()),
      password,
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    jwtService.sign.mockReturnValue('mock-jwt-token');

    await useCase.execute({
      email,
      password: plainPassword,
      organizationCode: mockOrganizationCode,
    });

    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: 'test@example.com' }),
      mockOrganizationId,
    );
  });

  it('should throw error for invalid email format', async () => {
    const email = 'invalid-email';
    const password = 'password123';

    await expect(
      useCase.execute({ email, password, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow('Invalid email format');

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(jwtService.sign).not.toHaveBeenCalled();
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
      useCase.execute({ email, password, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow(ForbiddenException);

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(jwtService.sign).not.toHaveBeenCalled();
  });
});
