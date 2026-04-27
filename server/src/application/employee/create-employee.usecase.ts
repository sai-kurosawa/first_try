import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '../../domain/employee/employee.repository';
import { Employee } from '../../domain/employee/employee.entity';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { CreateEmployeeDto, EmployeeResponseDto } from './dto/employee.dto';
import {
  EmployeeStoreRepository,
  EMPLOYEE_STORE_REPOSITORY,
  EmployeeStore,
} from '../../domain/employee-store';

@Injectable()
export class CreateEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(EMPLOYEE_STORE_REPOSITORY)
    private readonly employeeStoreRepository: EmployeeStoreRepository,
  ) {}

  async execute(dto: CreateEmployeeDto, organizationId: string): Promise<EmployeeResponseDto> {
    const email = Email.create(dto.email);
    const existingEmployee = await this.employeeRepository.findByEmail(email, organizationId);

    if (existingEmployee) {
      throw new ConflictException('Employee with this email already exists');
    }

    const name = EmployeeName.create(dto.name);
    const password = await Password.create(dto.password);

    const employee = Employee.create({
      name,
      email,
      password,
      organizationId,
      isOwner: dto.isOwner ?? false,
    });

    await this.employeeRepository.create(employee);

    // Associate employee with stores
    const storeIds = dto.storeIds || [];
    for (const storeId of storeIds) {
      const employeeStore = EmployeeStore.create({
        employeeId: employee.id,
        storeId,
        organizationId,
      });
      await this.employeeStoreRepository.create(employeeStore);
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
