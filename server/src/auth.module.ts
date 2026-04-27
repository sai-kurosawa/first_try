import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// Domain
import { EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import { ORGANIZATION_REPOSITORY } from '@domain/organization/organization.repository';
import { PASSWORD_RESET_TOKEN_REPOSITORY } from './domain/password-reset-token';

// Application
import { RegisterEmployeeUseCase } from '@application/auth/register-user.usecase';
import { LoginUseCase } from '@application/auth/login.usecase';
import { RequestPasswordResetUseCase } from '@application/auth/request-password-reset.usecase';
import { ResetPasswordUseCase } from '@application/auth/reset-password.usecase';

// Infrastructure
import { EmployeeRepositoryImpl } from '@infrastructure/persistence/employee.repository.impl';
import { OrganizationRepositoryImpl } from '@infrastructure/persistence/organization.repository.impl';
import { PasswordResetTokenRepositoryImpl } from '@infrastructure/persistence/password-reset-token.repository.impl';
import { PasswordResetTokenService } from '@infrastructure/auth/password-reset-token.service';
import { JwtStrategy } from '@infrastructure/auth/jwt.strategy';
import { MailServiceImpl } from '@infrastructure/mail/mail.service.impl';
import { MAIL_SERVICE } from '@domain/mail/mail.service';

// Presentation
import { AuthController } from '@presentation/rest/auth.controller';

// Config
import { getJwtConfig } from './config/app.config';

const jwtConfig = getJwtConfig();

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: jwtConfig.secret,
      signOptions: {
        expiresIn: jwtConfig.expiresIn,
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: EMPLOYEE_REPOSITORY,
      useClass: EmployeeRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: PASSWORD_RESET_TOKEN_REPOSITORY,
      useClass: PasswordResetTokenRepositoryImpl,
    },
    {
      provide: MAIL_SERVICE,
      useClass: MailServiceImpl,
    },
    RegisterEmployeeUseCase,
    LoginUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    PasswordResetTokenService,
    JwtStrategy,
  ],
  exports: [JwtStrategy, PassportModule, JwtModule],
})
export class AuthModule {}
