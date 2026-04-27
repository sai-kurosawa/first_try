import {
  Controller,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  HttpException,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RegisterEmployeeUseCase } from '@application/auth/register-user.usecase';
import { LoginUseCase } from '@application/auth/login.usecase';
import { RequestPasswordResetUseCase } from '@application/auth/request-password-reset.usecase';
import { ResetPasswordUseCase } from '@application/auth/reset-password.usecase';
import {
  RegisterDto,
  LoginDto,
  AuthResponseDto,
  PasswordResetRequestDto,
  PasswordResetDto,
} from '@application/auth/dto/auth.dto';

@ApiTags('auth')
@Controller(':organizationCode/manage/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly registerEmployeeUseCase: RegisterEmployeeUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'Employee successfully registered',
    type: AuthResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input or email already exists' })
  async register(@Param('organizationCode') organizationCode: string, @Body() dto: RegisterDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${organizationCode}/manage/auth/register - email: ${dto.email}, name: ${dto.name}`,
    );

    try {
      const user = await this.registerEmployeeUseCase.execute({
        ...dto,
        organizationCode,
      });
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${organizationCode}/manage/auth/register - Success - userId: ${user.id}, email: ${user.email.value} (${duration}ms)`,
      );
      return {
        id: user.id,
        email: user.email.value,
        createdAt: user.createdAt,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof ConflictException) {
        this.logger.warn(
          `[POST] /${organizationCode}/manage/auth/register - Conflict - email: ${dto.email} (${duration}ms)`,
        );
        throw error;
      }
      if (error instanceof NotFoundException) {
        this.logger.warn(
          `[POST] /${organizationCode}/manage/auth/register - NotFound - organizationCode: ${organizationCode} (${duration}ms)`,
        );
        throw error;
      }
      if (error?.message === 'Email already registered')
        throw new ConflictException('Employee with this email already exists');
      this.logger.error(
        `[POST] /${organizationCode}/manage/auth/register - Failed - email: ${dto.email} (${duration}ms)`,
        error.stack,
      );
      throw new HttpException(error.message || 'Registration failed', HttpStatus.BAD_REQUEST);
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: AuthResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  async login(
    @Param('organizationCode') organizationCode: string,
    @Body() dto: LoginDto,
  ): Promise<AuthResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${organizationCode}/manage/auth/login - email: ${dto.email}, organizationCode: ${organizationCode}`,
    );

    try {
      const result = await this.loginUseCase.execute({
        ...dto,
        organizationCode,
      });
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${organizationCode}/manage/auth/login - Success - employeeId: ${result.employeeId}, email: ${result.email} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof UnauthorizedException) {
        this.logger.warn(
          `[POST] /${organizationCode}/manage/auth/login - Unauthorized - email: ${dto.email} (${duration}ms)`,
        );
        throw error;
      }
      if (error instanceof NotFoundException) {
        this.logger.warn(
          `[POST] /${organizationCode}/manage/auth/login - NotFound - organizationCode: ${organizationCode} (${duration}ms)`,
        );
        throw error;
      }
      this.logger.error(
        `[POST] /${organizationCode}/manage/auth/login - Failed - email: ${dto.email} (${duration}ms)`,
        error.stack,
      );
      throw new HttpException(error.message || 'Login failed', HttpStatus.UNAUTHORIZED);
    }
  }

  @Post('password-reset/request')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({
    status: 200,
    description: 'Password reset request processed',
  })
  async requestPasswordReset(
    @Param('organizationCode') organizationCode: string,
    @Body() dto: PasswordResetRequestDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${organizationCode}/manage/auth/password-reset/request - email: ${dto.email}`,
    );

    try {
      const result = await this.requestPasswordResetUseCase.execute({
        ...dto,
        organizationCode,
      });
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${organizationCode}/manage/auth/password-reset/request - Success - email: ${dto.email} (${duration}ms)`,
      );
      return {
        message: result.message,
        // In production, don't return the token in the response
        // token: result.token,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof NotFoundException) {
        this.logger.warn(
          `[POST] /${organizationCode}/manage/auth/password-reset/request - NotFound - email: ${dto.email} (${duration}ms)`,
        );
        throw error;
      }
      this.logger.error(
        `[POST] /${organizationCode}/manage/auth/password-reset/request - Failed - email: ${dto.email} (${duration}ms)`,
        error.stack,
      );
      throw new HttpException(
        error.message || 'Password reset request failed',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // This one doesn't necessarily need organizationCode because it uses a unique token
  // But for consistency in API structure, we can keep it under the prefix
  @Post('password-reset/confirm')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm password reset with token' })
  @ApiResponse({
    status: 200,
    description: 'Password reset successful',
  })
  @ApiBadRequestResponse({ description: 'Invalid or expired token' })
  async confirmPasswordReset(
    @Param('organizationCode') _organizationCode: string,
    @Body() dto: PasswordResetDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${_organizationCode}/manage/auth/password-reset/confirm - token: ${dto.token?.substring(0, 10)}...`,
    );

    try {
      const result = await this.resetPasswordUseCase.execute(dto);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${_organizationCode}/manage/auth/password-reset/confirm - Success (${duration}ms)`,
      );
      return {
        message: result.message,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof UnauthorizedException) {
        this.logger.warn(
          `[POST] /${_organizationCode}/manage/auth/password-reset/confirm - Unauthorized (${duration}ms)`,
        );
        throw error;
      }
      if (error instanceof NotFoundException) {
        this.logger.warn(
          `[POST] /${_organizationCode}/manage/auth/password-reset/confirm - NotFound (${duration}ms)`,
        );
        throw error;
      }
      if (error?.message === 'Invalid or expired password reset token')
        throw new UnauthorizedException('Invalid or expired password reset token');
      if (error?.message === 'Employee not found')
        throw new NotFoundException('Employee not found');
      this.logger.error(
        `[POST] /${_organizationCode}/manage/auth/password-reset/confirm - Failed (${duration}ms)`,
        error.stack,
      );
      throw new HttpException(error.message || 'Password reset failed', HttpStatus.BAD_REQUEST);
    }
  }
}
