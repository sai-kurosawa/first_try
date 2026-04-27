import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '../../domain/employee/employee.repository';
import { EmployeeResponseDto } from './dto/employee.dto';

@Injectable()
export class GetEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  async execute(id: string, organizationId: string): Promise<EmployeeResponseDto> {
    const employeeWithStores = await this.employeeRepository.findByIdWithStores(id);

    if (!employeeWithStores) {
      throw new NotFoundException('Employee not found');
    }

    const { employee, storeIds } = employeeWithStores;

    if (employee.organizationId !== organizationId) {
      throw new ForbiddenException('You do not have access to this employee');
    }

    return new EmployeeResponseDto({
      id: employee.id,
      name: employee.name.value,
      email: employee.email.value,
      organizationId: employee.organizationId,
      storeIds,
      isOwner: employee.isOwner,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    });
  }
}
