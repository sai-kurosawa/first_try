import { RequestPasswordResetUseCase } from './request-password-reset.usecase';
import { EmployeeRepository } from '@domain/employee/employee.repository';
import { OrganizationRepository } from '@domain/organization/organization.repository';
import { PasswordResetTokenService } from '@infrastructure/auth/password-reset-token.service';
import { MailService } from '@domain/mail/mail.service';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Organization } from '@domain/organization/organization.entity';

describe('RequestPasswordResetUseCase', () => {
  let useCase: RequestPasswordResetUseCase;
  let employeeRepository: jest.Mocked<EmployeeRepository>;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let tokenService: jest.Mocked<PasswordResetTokenService>;
  let mailService: jest.Mocked<MailService>;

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

    tokenService = {
      generateToken: jest.fn(),
      verifyToken: jest.fn(),
      deleteToken: jest.fn(),
    } as unknown as jest.Mocked<PasswordResetTokenService>;

    mailService = {
      sendReservationConfirmation: jest.fn(),
      sendWithTemplate: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    } as unknown as jest.Mocked<MailService>;

    useCase = new RequestPasswordResetUseCase(
      employeeRepository,
      organizationRepository,
      tokenService,
      mailService,
    );

    organizationRepository.findByCode.mockResolvedValue({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
    } as Organization);
  });

  it('should generate reset token for existing user', async () => {
    const email = 'test@example.com';
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    tokenService.generateToken.mockResolvedValue('reset-token-123');

    const result = await useCase.execute({ email, organizationCode: mockOrganizationCode });

    expect(result.token).toBeNull();
    expect(result.message).toContain('If the email exists');
    expect(tokenService.generateToken).toHaveBeenCalledWith(employee.id);
    expect(mailService.sendWithTemplate).toHaveBeenCalled();
    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: email }),
      mockOrganizationId,
    );
  });

  it('should throw error if organization not found', async () => {
    const email = 'test@example.com';
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(
      useCase.execute({ email, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should not throw error for non-existent email (security)', async () => {
    const email = 'nonexistent@example.com';

    employeeRepository.findByEmail.mockResolvedValue(null);

    const result = await useCase.execute({ email, organizationCode: mockOrganizationCode });

    expect(result.token).toBeNull();
    expect(result.message).toContain('If the email exists');
    expect(tokenService.generateToken).not.toHaveBeenCalled();
  });

  it('should normalize email before lookup', async () => {
    const email = 'Test@Example.COM';
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email.toLowerCase()),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    tokenService.generateToken.mockResolvedValue('reset-token-123');

    await useCase.execute({ email, organizationCode: mockOrganizationCode });

    expect(employeeRepository.findByEmail).toHaveBeenCalledWith(
      expect.objectContaining({ _value: 'test@example.com' }),
      mockOrganizationId,
    );
  });

  it('should throw error for invalid email format', async () => {
    const email = 'invalid-email';

    await expect(
      useCase.execute({ email, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow('Invalid email format');

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(tokenService.generateToken).not.toHaveBeenCalled();
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const email = 'test@example.com';

    organizationRepository.findByCode.mockResolvedValue({
      id: mockOrganizationId,
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
    } as Organization);

    await expect(
      useCase.execute({ email, organizationCode: mockOrganizationCode }),
    ).rejects.toThrow(ForbiddenException);

    expect(employeeRepository.findByEmail).not.toHaveBeenCalled();
    expect(tokenService.generateToken).not.toHaveBeenCalled();
  });

  it('should handle email send failure gracefully', async () => {
    const email = 'test@example.com';
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    tokenService.generateToken.mockResolvedValue('reset-token-123');
    mailService.sendWithTemplate.mockRejectedValue(new Error('Email send failed'));

    const result = await useCase.execute({ email, organizationCode: mockOrganizationCode });

    expect(result.token).toBeNull();
    expect(result.message).toContain('If the email exists');
    expect(tokenService.generateToken).toHaveBeenCalledWith(employee.id);
    expect(mailService.sendWithTemplate).toHaveBeenCalled();
    // エラーが発生しても処理は続行される
  });

  it('should use default CLIENT_URL when environment variable is not set', async () => {
    const email = 'test@example.com';
    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create(email),
      password: await Password.create('password123'),
      organizationId: mockOrganizationId,
    });

    employeeRepository.findByEmail.mockResolvedValue(employee);
    tokenService.generateToken.mockResolvedValue('reset-token-123');

    const originalClientUrl = process.env.CLIENT_URL;
    delete process.env.CLIENT_URL;

    await useCase.execute({ email, organizationCode: mockOrganizationCode });

    expect(mailService.sendWithTemplate).toHaveBeenCalled();
    const callArgs = (mailService.sendWithTemplate as jest.Mock).mock.calls[0];
    expect(callArgs[2]).toContain('http://localhost:3000'); // デフォルトURL

    if (originalClientUrl) {
      process.env.CLIENT_URL = originalClientUrl;
    }
  });
});
