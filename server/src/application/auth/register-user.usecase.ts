import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '@domain/organization/organization.repository';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { Password } from '@domain/employee/password.vo';

interface RegisterEmployeeInput {
  name: string;
  email: string;
  password: string;
  organizationCode: string;
}

@Injectable()
export class RegisterEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  async execute(input: RegisterEmployeeInput): Promise<Employee> {
    const email = Email.create(input.email);
    const password = await Password.create(input.password);

    // Find organization
    const organization = await this.organizationRepository.findByCode(input.organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }

    // Check if employee already exists in this organization
    const existingEmployee = await this.employeeRepository.findByEmail(email, organization.id);
    if (existingEmployee) {
      throw new Error('Email already registered');
    }

    // Create and save new employee
    const employee = Employee.create({
      name: EmployeeName.create(input.name),
      email,
      password,
      organizationId: organization.id,
    });
    await this.employeeRepository.create(employee);
    return employee;
  }
}
