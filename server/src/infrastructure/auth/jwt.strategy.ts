import { Inject, Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import { getJwtConfig } from '../../config/app.config';

interface JwtPayload {
  sub: string;
  email: string;
  organizationId?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getJwtConfig().secret,
    });
  }

  async validate(payload: JwtPayload) {
    this.logger.debug(`JWT validation - employeeId: ${payload.sub}, email: ${payload.email}`);

    const employeeWithStores = await this.employeeRepository.findByIdWithStores(payload.sub);

    if (!employeeWithStores) {
      this.logger.warn(`JWT validation failed - Employee not found: ${payload.sub}`);
      throw new UnauthorizedException('Employee not found');
    }

    const { employee, storeIds } = employeeWithStores;

    if (!employee.isActive) {
      this.logger.warn(
        `JWT validation failed - Employee inactive: ${payload.sub}, employeeId: ${employee.id}`,
      );
      throw new UnauthorizedException('Employee is inactive');
    }

    this.logger.debug(
      `JWT validation successful - employeeId: ${employee.id}, email: ${employee.email.value}, organizationId: ${employee.organizationId}, storeIds: ${JSON.stringify(storeIds)}`,
    );

    return {
      employeeId: employee.id,
      email: employee.email.value,
      organizationId: employee.organizationId,
      storeIds,
      isOwner: employee.isOwner,
    };
  }
}
