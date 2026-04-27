import { Inject, Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/organization.repository';
import { PasswordResetTokenService } from '@infrastructure/auth/password-reset-token.service';
import { Email } from '@domain/employee/email.vo';
import { MailService, MAIL_SERVICE } from '@domain/mail/mail.service';

interface RequestPasswordResetInput {
  email: string;
  organizationCode: string;
}

interface RequestPasswordResetOutput {
  token: string | null;
  message: string;
}

@Injectable()
export class RequestPasswordResetUseCase {
  private readonly logger = new Logger(RequestPasswordResetUseCase.name);

  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    private readonly tokenService: PasswordResetTokenService,
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailService,
  ) {}

  async execute(input: RequestPasswordResetInput): Promise<RequestPasswordResetOutput> {
    const email = Email.create(input.email);

    // Find organization
    const organization = await this.organizationRepository.findByCode(input.organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }

    // Find employee
    const employee = await this.employeeRepository.findByEmail(email, organization.id);

    // For security, don't reveal if email exists
    if (!employee) {
      return {
        token: null,
        message: 'If the email exists, a password reset link will be sent to it.',
      };
    }

    // Generate reset token
    const token = await this.tokenService.generateToken(employee.id);

    // Send password reset email
    await this.sendPasswordResetEmail(
      email.value,
      employee.name.value,
      input.organizationCode,
      token,
    );

    // Log token in debug level (only visible in development)
    this.logger.debug(
      `Password reset token for ${email.value} in ${input.organizationCode}: ${token}`,
    );
    this.logger.debug('Token will expire in 15 minutes.');

    return {
      token: null, // Don't return token in production
      message: 'If the email exists, a password reset link will be sent to it.',
    };
  }

  private async sendPasswordResetEmail(
    email: string,
    employeeName: string,
    organizationCode: string,
    token: string,
  ): Promise<void> {
    // Build password reset URL
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const resetUrl = `${clientUrl}/${organizationCode}/manage/password-reset/confirm?token=${token}`;

    // Send password reset email
    const subject = '【パスワードリセット】パスワード再設定のご案内';
    const body = `
${employeeName} 様

パスワードリセットのリクエストを受け付けました。
以下のリンクからパスワードを再設定してください。

${resetUrl}

このリンクは15分間有効です。
もしこのリクエストをしていない場合は、このメールを無視してください。

このメールに心当たりがない場合は、お手数ですがサポートまでご連絡ください。
    `.trim();

    try {
      await this.mailService.sendWithTemplate(email, subject, body);
      this.logger.log(`Password reset email sent to ${email} in ${organizationCode}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email to ${email}`, error);
      // メール送信に失敗しても、セキュリティのため成功メッセージを返す
    }
  }
}
