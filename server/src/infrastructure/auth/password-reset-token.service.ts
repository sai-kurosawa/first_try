import { Inject, Injectable } from '@nestjs/common';
import {
  PasswordResetToken,
  PasswordResetTokenRepository,
  PASSWORD_RESET_TOKEN_REPOSITORY,
} from '../../domain/password-reset-token';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';

@Injectable()
export class PasswordResetTokenService {
  constructor(
    @Inject(PASSWORD_RESET_TOKEN_REPOSITORY)
    private readonly tokenRepository: PasswordResetTokenRepository,
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  async generateToken(employeeId: string): Promise<string> {
    // Delete any existing tokens for this employee
    await this.tokenRepository.deleteByEmployeeId(employeeId);

    // Clean up expired tokens
    await this.tokenRepository.deleteExpiredTokens();

    // Get employee to retrieve organizationId
    const employee = await this.employeeRepository.findById(employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }

    // Create new token
    const token = PasswordResetToken.create({
      employeeId,
      organizationId: employee.organizationId,
    });
    await this.tokenRepository.save(token);

    return token.token;
  }

  async verifyToken(token: string): Promise<string | null> {
    const tokenEntity = await this.tokenRepository.findByToken(token);

    if (!tokenEntity) {
      return null;
    }

    if (!tokenEntity.isValid()) {
      await this.tokenRepository.deleteByToken(token);
      return null;
    }

    return tokenEntity.employeeId;
  }

  async deleteToken(token: string): Promise<void> {
    await this.tokenRepository.deleteByToken(token);
  }
}
