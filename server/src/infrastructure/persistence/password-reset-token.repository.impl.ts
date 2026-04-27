import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import {
  PasswordResetToken,
  PasswordResetTokenRepository,
} from '../../domain/password-reset-token';

@Injectable()
export class PasswordResetTokenRepositoryImpl implements PasswordResetTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(token: PasswordResetToken): Promise<PasswordResetToken> {
    const data = await this.prisma.passwordResetToken.create({
      data: {
        id: token.id,
        token: token.token,
        employeeId: token.employeeId,
        organizationId: token.organizationId,
        expiresAt: token.expiresAt,
      },
    });

    return PasswordResetToken.reconstitute({
      id: data.id,
      token: data.token,
      employeeId: data.employeeId,
      organizationId: data.organizationId,
      expiresAt: data.expiresAt,
      createdAt: data.createdAt,
    });
  }

  async findByToken(token: string): Promise<PasswordResetToken | null> {
    const data = await this.prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!data) {
      return null;
    }

    return PasswordResetToken.reconstitute({
      id: data.id,
      token: data.token,
      employeeId: data.employeeId,
      organizationId: data.organizationId,
      expiresAt: data.expiresAt,
      createdAt: data.createdAt,
    });
  }

  async deleteByToken(token: string): Promise<void> {
    await this.prisma.passwordResetToken.deleteMany({
      where: { token },
    });
  }

  async deleteExpiredTokens(): Promise<void> {
    await this.prisma.passwordResetToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  async deleteByEmployeeId(employeeId: string): Promise<void> {
    await this.prisma.passwordResetToken.deleteMany({
      where: { employeeId },
    });
  }
}
