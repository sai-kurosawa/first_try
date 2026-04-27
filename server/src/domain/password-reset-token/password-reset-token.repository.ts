import { PasswordResetToken } from './password-reset-token.entity';

export const PASSWORD_RESET_TOKEN_REPOSITORY = Symbol('PasswordResetTokenRepository');

export interface PasswordResetTokenRepository {
  save(token: PasswordResetToken): Promise<PasswordResetToken>;
  findByToken(token: string): Promise<PasswordResetToken | null>;
  deleteByToken(token: string): Promise<void>;
  deleteExpiredTokens(): Promise<void>;
  deleteByEmployeeId(employeeId: string): Promise<void>;
}
