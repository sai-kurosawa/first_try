import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/organization.repository';
import { Email } from '@domain/employee/email.vo';

interface LoginInput {
  email: string;
  password: string;
  organizationCode: string;
}

interface LoginOutput {
  accessToken: string;
  employeeId: string;
  email: string;
}

@Injectable()
export class LoginUseCase {
  private readonly logger = new Logger(LoginUseCase.name);

  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    this.logger.log(
      `Login attempt - email: ${input.email}, organizationCode: ${input.organizationCode}`,
    );
    const email = Email.create(input.email);

    // Find organization
    const organization = await this.organizationRepository.findByCode(input.organizationCode);
    if (!organization) {
      this.logger.warn(`Login failed - Organization not found: ${input.organizationCode}`);
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      this.logger.warn(`Login failed - Organization inactive: ${input.organizationCode}`);
      throw new ForbiddenException('Organization is inactive');
    }

    this.logger.debug(
      `Organization found - id: ${organization.id}, code: ${input.organizationCode}`,
    );

    // Find employee
    const employee = await this.employeeRepository.findByEmail(email, organization.id);
    if (!employee) {
      this.logger.warn(
        `Login failed - Employee not found: ${input.email}, organizationId: ${organization.id}`,
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.debug(
      `Employee found - id: ${employee.id}, email: ${input.email}, isActive: ${employee.isActive}`,
    );

    // Verify password
    const isPasswordValid = await employee.verifyPassword(input.password);
    if (!isPasswordValid) {
      this.logger.warn(
        `Login failed - Invalid password: ${input.email}, employeeId: ${employee.id}`,
      );
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT
    // Ideally we include organizationId in the token to verify it later
    const payload = {
      sub: employee.id,
      email: employee.email.value,
      organizationId: organization.id,
    };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(
      `Login successful - employeeId: ${employee.id}, email: ${input.email}, organizationId: ${organization.id}`,
    );

    return {
      accessToken,
      employeeId: employee.id,
      email: employee.email.value,
    };
  }
}
