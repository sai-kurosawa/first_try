import { ResetPasswordUseCase } from './reset-password.usecase';
import { EmployeeRepository } from '@domain/employee/employee.repository';
import { PasswordResetTokenService } from '@infrastructure/auth/password-reset-token.service';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';

describe('ResetPasswordUseCase', () => {
  let useCase: ResetPasswordUseCase;
  let repository: jest.Mocked<EmployeeRepository>;
  let tokenService: jest.Mocked<PasswordResetTokenService>;

  const mockOrganizationId = 'org-123';

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findByIdWithStores: jest.fn(),
      findByEmail: jest.fn(),
      findAllByOrganizationId: jest.fn(),
      findAllWithStores: jest.fn(),
      delete: jest.fn(),
    } as any;

    tokenService = {
      generateToken: jest.fn(),
      verifyToken: jest.fn(),
      deleteToken: jest.fn(),
    } as unknown as jest.Mocked<PasswordResetTokenService>;

    useCase = new ResetPasswordUseCase(repository, tokenService);
  });

  it('should reset password with valid token', async () => {
    const employeeId = 'employee-id-123';
    const token = 'valid-token';
    const newPassword = 'newpassword123';

    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create('test@example.com'),
      password: await Password.create('oldpassword'),
      organizationId: mockOrganizationId,
    });

    tokenService.verifyToken.mockResolvedValue(employeeId);
    repository.findById.mockResolvedValue(employee);
    repository.update.mockResolvedValue();
    tokenService.deleteToken.mockResolvedValue();

    const result = await useCase.execute({ token, newPassword });

    expect(result.success).toBe(true);
    expect(result.message).toContain('Password has been reset successfully');
    expect(tokenService.verifyToken).toHaveBeenCalledWith(token);
    expect(repository.findById).toHaveBeenCalledWith(employeeId);
    expect(repository.update).toHaveBeenCalled();
    expect(tokenService.deleteToken).toHaveBeenCalledWith(token);
  });

  it('should throw error for invalid token', async () => {
    const token = 'invalid-token';
    const newPassword = 'newpassword123';

    tokenService.verifyToken.mockResolvedValue(null);

    await expect(useCase.execute({ token, newPassword })).rejects.toThrow(
      'Invalid or expired reset token',
    );

    expect(repository.findById).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
    expect(tokenService.deleteToken).not.toHaveBeenCalled();
  });

  it('should throw error for expired token', async () => {
    const token = 'expired-token';
    const newPassword = 'newpassword123';

    tokenService.verifyToken.mockResolvedValue(null);

    await expect(useCase.execute({ token, newPassword })).rejects.toThrow(
      'Invalid or expired reset token',
    );

    expect(repository.findById).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
  });

  it('should throw error if user not found', async () => {
    const employeeId = 'non-existent-employee';
    const token = 'valid-token';
    const newPassword = 'newpassword123';

    tokenService.verifyToken.mockResolvedValue(employeeId);
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute({ token, newPassword })).rejects.toThrow('Employee not found');

    expect(repository.update).not.toHaveBeenCalled();
    expect(tokenService.deleteToken).not.toHaveBeenCalled();
  });

  it('should throw error for weak password', async () => {
    const employeeId = 'employee-id-123';
    const token = 'valid-token';
    const newPassword = '123'; // Too short

    tokenService.verifyToken.mockResolvedValue(employeeId);

    await expect(useCase.execute({ token, newPassword })).rejects.toThrow(
      'Password must be at least 8 characters',
    );

    expect(repository.findById).not.toHaveBeenCalled();
    expect(repository.update).not.toHaveBeenCalled();
    expect(tokenService.deleteToken).not.toHaveBeenCalled();
  });

  it('should delete token after successful password reset', async () => {
    const employeeId = 'employee-id-123';
    const token = 'valid-token';
    const newPassword = 'newpassword123';

    const employee = Employee.create({
      name: EmployeeName.create('Test User'),
      email: Email.create('test@example.com'),
      password: await Password.create('oldpassword'),
      organizationId: mockOrganizationId,
    });

    tokenService.verifyToken.mockResolvedValue(employeeId);
    repository.findById.mockResolvedValue(employee);
    repository.update.mockResolvedValue();
    tokenService.deleteToken.mockResolvedValue();

    await useCase.execute({ token, newPassword });

    expect(tokenService.deleteToken).toHaveBeenCalledWith(token);
  });
});
