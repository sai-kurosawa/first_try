import { Module } from '@nestjs/common';
import { EmployeeRepositoryImpl } from './infrastructure/persistence/employee.repository.impl';
import { EmployeeStoreRepositoryImpl } from './infrastructure/persistence/employee-store.repository.impl';
import { OrganizationRepositoryImpl } from './infrastructure/persistence/organization.repository.impl';
import { CreateEmployeeUseCase } from './application/employee/create-employee.usecase';
import { UpdateEmployeeUseCase } from './application/employee/update-employee.usecase';
import { UpdateMyAccountUseCase } from './application/employee/update-my-account.usecase';
import { DeleteEmployeeUseCase } from './application/employee/delete-employee.usecase';
import { GetEmployeeUseCase } from './application/employee/get-employee.usecase';
import { GetEmployeesUseCase } from './application/employee/get-employees.usecase';
import { EmployeeController } from './presentation/rest/employee.controller';
import { ORGANIZATION_REPOSITORY } from './domain/organization/organization.repository';
import { EMPLOYEE_REPOSITORY } from './domain/employee/employee.repository';
import { EMPLOYEE_STORE_REPOSITORY } from './domain/employee-store';
import { OrganizationGuard } from './infrastructure/auth/organization.guard';

@Module({
  controllers: [EmployeeController],
  providers: [
    OrganizationGuard,
    CreateEmployeeUseCase,
    UpdateEmployeeUseCase,
    UpdateMyAccountUseCase,
    DeleteEmployeeUseCase,
    GetEmployeeUseCase,
    GetEmployeesUseCase,
    {
      provide: EMPLOYEE_REPOSITORY,
      useClass: EmployeeRepositoryImpl,
    },
    {
      provide: EMPLOYEE_STORE_REPOSITORY,
      useClass: EmployeeStoreRepositoryImpl,
    },
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
  ],
  exports: [],
})
export class EmployeeModule {}
