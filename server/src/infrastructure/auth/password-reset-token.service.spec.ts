import { Test, TestingModule } from '@nestjs/testing';
import { PasswordResetTokenService } from './password-reset-token.service';
import {
  PasswordResetToken,
  PasswordResetTokenRepository,
  PASSWORD_RESET_TOKEN_REPOSITORY,
} from '../../domain/password-reset-token';
import { EMPLOYEE_REPOSITORY, EmployeeRepository } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';

describe('PasswordResetTokenService', () => {
  let service: PasswordResetTokenService;
  let mockRepository: jest.Mocked<PasswordResetTokenRepository>;
  let mockEmployeeRepository: jest.Mocked<EmployeeRepository>;

  const mockOrganizationId = 'org-123';

  beforeEach(async () => {
    mockRepository = {
      save: jest.fn(),
      findByToken: jest.fn(),
      deleteByToken: jest.fn(),
      deleteExpiredTokens: jest.fn(),
      deleteByEmployeeId: jest.fn(),
    };

    mockEmployeeRepository = {
      findById: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordResetTokenService,
        {
          provide: PASSWORD_RESET_TOKEN_REPOSITORY,
          useValue: mockRepository,
        },
        {
          provide: EMPLOYEE_REPOSITORY,
          useValue: mockEmployeeRepository,
        },
      ],
    }).compile();

    service = module.get<PasswordResetTokenService>(PasswordResetTokenService);
  });

  describe('generateToken', () => {
    it('should generate a token and save it', async () => {
      const employeeId = 'employee-123';
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      mockRepository.deleteByEmployeeId.mockResolvedValue();
      mockRepository.deleteExpiredTokens.mockResolvedValue();
      mockEmployeeRepository.findById.mockResolvedValue(employee);
      mockRepository.save.mockImplementation(async (token) => token);

      const token = await service.generateToken(employeeId);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
      expect(mockRepository.deleteByEmployeeId).toHaveBeenCalledWith(employeeId);
      expect(mockRepository.deleteExpiredTokens).toHaveBeenCalled();
      expect(mockEmployeeRepository.findById).toHaveBeenCalledWith(employeeId);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should generate different tokens for different calls', async () => {
      const employeeId = 'employee-123';
      const employee = Employee.create({
        name: EmployeeName.create('Test User'),
        email: Email.create('test@example.com'),
        password: await Password.create('password123'),
        organizationId: mockOrganizationId,
      });

      mockRepository.deleteByEmployeeId.mockResolvedValue();
      mockRepository.deleteExpiredTokens.mockResolvedValue();
      mockEmployeeRepository.findById.mockResolvedValue(employee);
      mockRepository.save.mockImplementation(async (token) => token);

      const token1 = await service.generateToken(employeeId);
      const token2 = await service.generateToken(employeeId);

      expect(token1).not.toBe(token2);
    });

    it('should throw error when employee not found', async () => {
      const employeeId = 'non-existent-employee';

      mockRepository.deleteByEmployeeId.mockResolvedValue();
      mockRepository.deleteExpiredTokens.mockResolvedValue();
      mockEmployeeRepository.findById.mockResolvedValue(null);

      await expect(service.generateToken(employeeId)).rejects.toThrow('Employee not found');
    });
  });

  describe('verifyToken', () => {
    it('should verify a valid token', async () => {
      const employeeId = 'employee-123';
      const mockToken = PasswordResetToken.create({
        employeeId,
        organizationId: mockOrganizationId,
      });
      mockRepository.findByToken.mockResolvedValue(mockToken);

      const result = await service.verifyToken(mockToken.token);

      expect(result).toBe(employeeId);
    });

    it('should return null for non-existent token', async () => {
      mockRepository.findByToken.mockResolvedValue(null);

      const result = await service.verifyToken('non-existent-token');

      expect(result).toBeNull();
    });

    it('should return null for expired token and delete it', async () => {
      const employeeId = 'employee-123';
      // Create an expired token
      const mockToken = PasswordResetToken.reconstitute({
        id: 'token-id',
        token: 'test-token',
        employeeId,
        organizationId: mockOrganizationId,
        expiresAt: new Date('2020-01-01'),
        createdAt: new Date('2020-01-01'),
      });
      mockRepository.findByToken.mockResolvedValue(mockToken);
      mockRepository.deleteByToken.mockResolvedValue();

      const result = await service.verifyToken('test-token');

      expect(result).toBeNull();
      expect(mockRepository.deleteByToken).toHaveBeenCalledWith('test-token');
    });
  });

  describe('deleteToken', () => {
    it('should delete a token', async () => {
      mockRepository.deleteByToken.mockResolvedValue();

      await service.deleteToken('test-token');

      expect(mockRepository.deleteByToken).toHaveBeenCalledWith('test-token');
    });

    it('should not throw error when deleting non-existent token', async () => {
      mockRepository.deleteByToken.mockResolvedValue();

      await expect(service.deleteToken('non-existent-token')).resolves.not.toThrow();
    });
  });
});
