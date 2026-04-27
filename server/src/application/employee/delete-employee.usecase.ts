import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '../../domain/employee/employee.repository';

@Injectable()
export class DeleteEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<void> {
    const employee = await this.employeeRepository.findById(id);

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (employee.organizationId !== organizationId) {
      throw new ForbiddenException('You do not have access to this employee');
    }

    await this.employeeRepository.delete(id);
  }
}
