import { Test, TestingModule } from '@nestjs/testing';
import { PasswordResetTokenRepositoryImpl } from './password-reset-token.repository.impl';
import { PrismaService } from './prisma.service';
import { PasswordResetToken } from '../../domain/password-reset-token';

describe('PasswordResetTokenRepositoryImpl', () => {
  let repository: PasswordResetTokenRepositoryImpl;
  let prismaService: jest.Mocked<PrismaService>;

  const mockEmployeeId = 'employee-123';
  const mockTokenString = 'mock-token-string';
  const mockId = 'token-id-123';
  const mockExpiresAt = new Date('2025-12-31');
  const mockCreatedAt = new Date('2025-01-01');

  beforeEach(async () => {
    const mockPrismaService = {
      passwordResetToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordResetTokenRepositoryImpl,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<PasswordResetTokenRepositoryImpl>(PasswordResetTokenRepositoryImpl);
    prismaService = module.get(PrismaService);
  });

  describe('save', () => {
    it('should save a password reset token', async () => {
      const token = PasswordResetToken.reconstitute({
        id: mockId,
        token: mockTokenString,
        employeeId: mockEmployeeId,
        organizationId: 'org-123',
        expiresAt: mockExpiresAt,
        createdAt: mockCreatedAt,
      });

      const prismaResult = {
        id: mockId,
        token: mockTokenString,
        employeeId: mockEmployeeId,
        organizationId: 'org-123',
        expiresAt: mockExpiresAt,
        createdAt: mockCreatedAt,
      };

      (prismaService.passwordResetToken.create as jest.Mock).mockResolvedValue(prismaResult);

      const result = await repository.save(token);

      expect(prismaService.passwordResetToken.create).toHaveBeenCalledWith({
        data: {
          id: mockId,
          token: mockTokenString,
          employeeId: mockEmployeeId,
          organizationId: 'org-123',
          expiresAt: mockExpiresAt,
        },
      });
      expect(result.id).toBe(mockId);
      expect(result.token).toBe(mockTokenString);
      expect(result.employeeId).toBe(mockEmployeeId);
    });
  });

  describe('findByToken', () => {
    it('should find a token by token string', async () => {
      const prismaResult = {
        id: mockId,
        token: mockTokenString,
        employeeId: mockEmployeeId,
        organizationId: 'org-123',
        expiresAt: mockExpiresAt,
        createdAt: mockCreatedAt,
      };

      (prismaService.passwordResetToken.findUnique as jest.Mock).mockResolvedValue(prismaResult);

      const result = await repository.findByToken(mockTokenString);

      expect(prismaService.passwordResetToken.findUnique).toHaveBeenCalledWith({
        where: { token: mockTokenString },
      });
      expect(result).not.toBeNull();
      expect(result?.id).toBe(mockId);
      expect(result?.token).toBe(mockTokenString);
      expect(result?.employeeId).toBe(mockEmployeeId);
    });

    it('should return null when token not found', async () => {
      (prismaService.passwordResetToken.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await repository.findByToken('non-existent-token');

      expect(result).toBeNull();
    });
  });

  describe('deleteByToken', () => {
    it('should delete a token by token string', async () => {
      (prismaService.passwordResetToken.deleteMany as jest.Mock).mockResolvedValue({ count: 1 });

      await repository.deleteByToken(mockTokenString);

      expect(prismaService.passwordResetToken.deleteMany).toHaveBeenCalledWith({
        where: { token: mockTokenString },
      });
    });
  });

  describe('deleteExpiredTokens', () => {
    it('should delete all expired tokens', async () => {
      (prismaService.passwordResetToken.deleteMany as jest.Mock).mockResolvedValue({ count: 5 });

      await repository.deleteExpiredTokens();

      expect(prismaService.passwordResetToken.deleteMany).toHaveBeenCalledWith({
        where: {
          expiresAt: {
            lt: expect.any(Date),
          },
        },
      });
    });
  });

  describe('deleteByEmployeeId', () => {
    it('should delete all tokens for an employee', async () => {
      (prismaService.passwordResetToken.deleteMany as jest.Mock).mockResolvedValue({ count: 2 });

      await repository.deleteByEmployeeId(mockEmployeeId);

      expect(prismaService.passwordResetToken.deleteMany).toHaveBeenCalledWith({
        where: { employeeId: mockEmployeeId },
      });
    });
  });
});
