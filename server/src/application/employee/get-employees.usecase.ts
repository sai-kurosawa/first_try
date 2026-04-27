import { Inject, Injectable } from '@nestjs/common';
import {
  EmployeeRepository,
  EMPLOYEE_REPOSITORY,
  EmployeeFilter,
} from '../../domain/employee/employee.repository';
import { EmployeeResponseDto } from './dto/employee.dto';

@Injectable()
export class GetEmployeesUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  async execute(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: EmployeeFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: EmployeeResponseDto[]; total: number }> {
    // JOINで一括取得することでN+1問題を回避
    const [employeesWithStores, total] =
      await this.employeeRepository.findAllByOrganizationIdWithStores(organizationId, params);

    return {
      items: employeesWithStores.map(
        ({ employee, storeIds }) =>
          new EmployeeResponseDto({
            id: employee.id,
            name: employee.name.value,
            email: employee.email.value,
            organizationId: employee.organizationId,
            storeIds,
            isOwner: employee.isOwner,
            createdAt: employee.createdAt,
            updatedAt: employee.updatedAt,
          }),
      ),
      total,
    };
  }
}
