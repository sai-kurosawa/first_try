import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { EmployeeRepository, EMPLOYEE_REPOSITORY } from '../../domain/employee/employee.repository';
import { Email } from '../../domain/employee/email.vo';
import { EmployeeName } from '../../domain/employee/employee-name.vo';
import { Password } from '../../domain/employee/password.vo';
import { UpdateEmployeeDto, EmployeeResponseDto } from './dto/employee.dto';
import {
  EmployeeStoreRepository,
  EMPLOYEE_STORE_REPOSITORY,
  EmployeeStore,
} from '../../domain/employee-store';

@Injectable()
export class UpdateEmployeeUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
    @Inject(EMPLOYEE_STORE_REPOSITORY)
    private readonly employeeStoreRepository: EmployeeStoreRepository,
  ) {}

  async execute(
    id: string,
    dto: UpdateEmployeeDto,
    organizationId: string,
  ): Promise<EmployeeResponseDto> {
    const employeeWithStores = await this.employeeRepository.findByIdWithStores(id);

    if (!employeeWithStores) {
      throw new NotFoundException('Employee not found');
    }

    const { employee, storeIds: currentStoreIds } = employeeWithStores;

    if (employee.organizationId !== organizationId) {
      throw new ForbiddenException('You do not have access to this employee');
    }

    let name: EmployeeName | undefined;
    if (dto.name) {
      name = EmployeeName.create(dto.name);
    }

    let email: Email | undefined;
    if (dto.email) {
      email = Email.create(dto.email);
      // Check if email is already taken by another employee in the same organization
      const existingEmployee = await this.employeeRepository.findByEmail(email, organizationId);
      if (existingEmployee && existingEmployee.id !== id) {
        throw new ConflictException('Employee with this email already exists');
      }
    }

    let password: Password | undefined;
    if (dto.password) {
      password = await Password.create(dto.password);
    }

    const updatedEmployee = employee.update({
      name,
      email,
      password,
      isOwner: dto.isOwner,
    });

    await this.employeeRepository.update(updatedEmployee);

    // Update store associations if storeIds is provided
    let finalStoreIds = currentStoreIds;
    if (dto.storeIds !== undefined) {
      const newStoreIds = dto.storeIds;

      // Remove stores that are no longer associated
      const storesToRemove = currentStoreIds.filter((sid) => !newStoreIds.includes(sid));
      for (const storeId of storesToRemove) {
        await this.employeeStoreRepository.deleteByEmployeeIdAndStoreId(id, storeId);
      }

      // Add new store associations
      const storesToAdd = newStoreIds.filter((sid) => !currentStoreIds.includes(sid));
      for (const storeId of storesToAdd) {
        const employeeStore = EmployeeStore.create({
          employeeId: id,
          storeId,
          organizationId,
        });
        await this.employeeStoreRepository.create(employeeStore);
      }

      finalStoreIds = newStoreIds;
    }

    return new EmployeeResponseDto({
      id: updatedEmployee.id,
      name: updatedEmployee.name.value,
      email: updatedEmployee.email.value,
      organizationId: updatedEmployee.organizationId,
      storeIds: finalStoreIds,
      isOwner: updatedEmployee.isOwner,
      createdAt: updatedEmployee.createdAt,
      updatedAt: updatedEmployee.updatedAt,
    });
  }
}
