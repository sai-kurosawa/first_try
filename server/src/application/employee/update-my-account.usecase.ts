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

@Injectable()
export class UpdateMyAccountUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY)
    private readonly employeeRepository: EmployeeRepository,
  ) {}

  /**
   * 自分自身のアカウント情報を更新
   * 名前、メールアドレス、パスワードのみ更新可能（isOwnerやstoreIdsは変更不可）
   */
  async execute(
    employeeId: string,
    dto: UpdateEmployeeDto,
    organizationId: string,
  ): Promise<EmployeeResponseDto> {
    const employeeWithStores = await this.employeeRepository.findByIdWithStores(employeeId);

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
      if (existingEmployee && existingEmployee.id !== employeeId) {
        throw new ConflictException('Employee with this email already exists');
      }
    }

    let password: Password | undefined;
    if (dto.password) {
      password = await Password.create(dto.password);
    }

    // 自分自身のアカウント更新では、isOwnerやstoreIdsは変更不可
    const updatedEmployee = employee.update({
      name,
      email,
      password,
      // isOwnerとisActiveは変更しない
    });

    await this.employeeRepository.update(updatedEmployee);

    // storeIdsは変更しない（自分自身のアカウント更新では変更不可）

    return new EmployeeResponseDto({
      id: updatedEmployee.id,
      name: updatedEmployee.name.value,
      email: updatedEmployee.email.value,
      organizationId: updatedEmployee.organizationId,
      storeIds: currentStoreIds,
      isOwner: updatedEmployee.isOwner,
      createdAt: updatedEmployee.createdAt,
      updatedAt: updatedEmployee.updatedAt,
    });
  }
}
