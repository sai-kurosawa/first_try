import { Inject, Injectable } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import { PasswordResetTokenService } from '@infrastructure/auth/password-reset-token.service';
import { Password } from '@domain/employee/password.vo';

interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

interface ResetPasswordOutput {
  success: boolean;
  message: string;
}

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    private readonly tokenService: PasswordResetTokenService,
  ) {}

  async execute(input: ResetPasswordInput): Promise<ResetPasswordOutput> {
    // Verify token
    const employeeId = await this.tokenService.verifyToken(input.token);
    if (!employeeId) {
      throw new Error('Invalid or expired reset token');
    }

    // Create new password (validates strength)
    const newPassword = await Password.create(input.newPassword);

    // Find employee
    const employee = await this.employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    // Update password
    const updatedEmployee = employee.updatePassword(newPassword);
    await this.employeeRepository.update(updatedEmployee);

    // Delete used token
    await this.tokenService.deleteToken(input.token);

    return {
      success: true,
      message: 'Password has been reset successfully',
    };
  }
}
