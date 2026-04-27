import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { RegisterEmployeeUseCase } from '@application/auth/register-user.usecase';
import { LoginUseCase } from '@application/auth/login.usecase';
import { RequestPasswordResetUseCase } from '@application/auth/request-password-reset.usecase';
import { ResetPasswordUseCase } from '@application/auth/reset-password.usecase';
import {
  RegisterDto,
  LoginDto,
  PasswordResetRequestDto,
  PasswordResetDto,
} from '@application/auth/dto/auth.dto';
import { ConflictException, UnauthorizedException, NotFoundException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let registerUseCase: jest.Mocked<RegisterEmployeeUseCase>;
  let loginUseCase: jest.Mocked<LoginUseCase>;
  let requestPasswordResetUseCase: jest.Mocked<RequestPasswordResetUseCase>;
  let resetPasswordUseCase: jest.Mocked<ResetPasswordUseCase>;

  const mockOrganizationCode = 'org-1';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: RegisterEmployeeUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: LoginUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: RequestPasswordResetUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: ResetPasswordUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    registerUseCase = module.get(RegisterEmployeeUseCase);
    loginUseCase = module.get(LoginUseCase);
    requestPasswordResetUseCase = module.get(RequestPasswordResetUseCase);
    resetPasswordUseCase = module.get(ResetPasswordUseCase);
  });

  describe('register', () => {
    it('should register a user successfully', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      // mock a successful use case result to match controller response shape access
      registerUseCase.execute.mockResolvedValue({
        id: 'user-1',
        email: { value: 'test@example.com' },
        createdAt: new Date(),
      } as any);
      await controller.register(mockOrganizationCode, dto);
      expect(registerUseCase.execute).toHaveBeenCalledWith({
        ...dto,
        organizationCode: mockOrganizationCode,
      });
    });

    it('should throw ConflictException if registration fails due to existing user', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123',
      };
      registerUseCase.execute.mockRejectedValue(
        new ConflictException('Employee with this email already exists'),
      );
      await expect(controller.register(mockOrganizationCode, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw ConflictException if error message is Email already registered', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123',
      };
      const error = new Error('Email already registered');
      registerUseCase.execute.mockRejectedValue(error);
      await expect(controller.register(mockOrganizationCode, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw HttpException for other registration errors', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      const error = new Error('Some other error');
      registerUseCase.execute.mockRejectedValue(error);
      await expect(controller.register(mockOrganizationCode, dto)).rejects.toThrow();
    });

    it('should throw HttpException with default message when error has no message', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      const error = { message: undefined } as unknown as Error;
      registerUseCase.execute.mockRejectedValue(error);
      await expect(controller.register(mockOrganizationCode, dto)).rejects.toThrow(
        'Registration failed',
      );
    });

    it('should throw NotFoundException if registration fails due to organization not found', async () => {
      const dto: RegisterDto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      registerUseCase.execute.mockRejectedValue(new NotFoundException('Organization not found'));
      await expect(controller.register(mockOrganizationCode, dto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('login', () => {
    it('should login a user and return an access token', async () => {
      const dto: LoginDto = { email: 'test@example.com', password: 'password123' };
      const authResponse = {
        accessToken: 'mockAccessToken',
        employeeId: 'user-123',
        email: 'test@example.com',
      };
      loginUseCase.execute.mockResolvedValue(authResponse);
      const result = await controller.login(mockOrganizationCode, dto);
      expect(loginUseCase.execute).toHaveBeenCalledWith({
        ...dto,
        organizationCode: mockOrganizationCode,
      });
      expect(result).toEqual(authResponse);
    });

    it('should throw UnauthorizedException if login fails', async () => {
      const dto: LoginDto = { email: 'wrong@example.com', password: 'wrongpassword' };
      loginUseCase.execute.mockRejectedValue(new UnauthorizedException('Invalid credentials'));
      await expect(controller.login(mockOrganizationCode, dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw NotFoundException if organization not found during login', async () => {
      const dto: LoginDto = { email: 'test@example.com', password: 'password123' };
      loginUseCase.execute.mockRejectedValue(new NotFoundException('Organization not found'));
      await expect(controller.login(mockOrganizationCode, dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw HttpException for other login errors', async () => {
      const dto: LoginDto = { email: 'test@example.com', password: 'password123' };
      const error = new Error('Some other error');
      loginUseCase.execute.mockRejectedValue(error);
      await expect(controller.login(mockOrganizationCode, dto)).rejects.toThrow();
    });

    it('should throw HttpException with default message when error has no message', async () => {
      const dto: LoginDto = { email: 'test@example.com', password: 'password123' };
      const error = { message: undefined } as unknown as Error;
      loginUseCase.execute.mockRejectedValue(error);
      await expect(controller.login(mockOrganizationCode, dto)).rejects.toThrow('Login failed');
    });
  });

  describe('requestPasswordReset', () => {
    it('should request password reset successfully', async () => {
      const dto: PasswordResetRequestDto = { email: 'test@example.com' };
      requestPasswordResetUseCase.execute.mockResolvedValue({ message: 'ok' } as any);
      await controller.requestPasswordReset(mockOrganizationCode, dto);
      expect(requestPasswordResetUseCase.execute).toHaveBeenCalledWith({
        ...dto,
        organizationCode: mockOrganizationCode,
      });
    });

    it('should throw NotFoundException if employee not found', async () => {
      const dto: PasswordResetRequestDto = { email: 'nonexistent@example.com' };
      requestPasswordResetUseCase.execute.mockRejectedValue(
        new NotFoundException('Employee not found'),
      );
      await expect(controller.requestPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw HttpException for other password reset request errors', async () => {
      const dto: PasswordResetRequestDto = { email: 'test@example.com' };
      const error = new Error('Some other error');
      requestPasswordResetUseCase.execute.mockRejectedValue(error);
      await expect(controller.requestPasswordReset(mockOrganizationCode, dto)).rejects.toThrow();
    });

    it('should throw HttpException with default message when error has no message', async () => {
      const dto: PasswordResetRequestDto = { email: 'test@example.com' };
      const error = { message: undefined } as unknown as Error;
      requestPasswordResetUseCase.execute.mockRejectedValue(error);
      await expect(controller.requestPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        'Password reset request failed',
      );
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      const token = 'mock-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      resetPasswordUseCase.execute.mockResolvedValue({ message: 'ok' } as any);
      await controller.confirmPasswordReset(mockOrganizationCode, dto);
      expect(resetPasswordUseCase.execute).toHaveBeenCalledWith(dto);
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      const token = 'invalid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      resetPasswordUseCase.execute.mockRejectedValue(
        new UnauthorizedException('Invalid or expired password reset token'),
      );
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw NotFoundException if user not found during reset', async () => {
      const token = 'valid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      resetPasswordUseCase.execute.mockRejectedValue(new NotFoundException('Employee not found'));
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw UnauthorizedException if error message is Invalid or expired password reset token', async () => {
      const token = 'invalid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      const error = new Error('Invalid or expired password reset token');
      resetPasswordUseCase.execute.mockRejectedValue(error);
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw NotFoundException if error message is Employee not found', async () => {
      const token = 'valid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      const error = new Error('Employee not found');
      resetPasswordUseCase.execute.mockRejectedValue(error);
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw HttpException for other password reset errors', async () => {
      const token = 'valid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      const error = new Error('Some other error');
      resetPasswordUseCase.execute.mockRejectedValue(error);
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow();
    });

    it('should throw HttpException with default message when error has no message', async () => {
      const token = 'valid-token';
      const dto: PasswordResetDto = { newPassword: 'newpassword123', token };
      const error = { message: undefined } as unknown as Error;
      resetPasswordUseCase.execute.mockRejectedValue(error);
      await expect(controller.confirmPasswordReset(mockOrganizationCode, dto)).rejects.toThrow(
        'Password reset failed',
      );
    });
  });
});
