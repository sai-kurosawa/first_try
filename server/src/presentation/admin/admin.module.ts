import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AdminController } from './admin.controller';
import { GetOrganizationsUseCase } from '../../application/organization/get-organizations.usecase';
import { GetOrganizationUseCase } from '../../application/organization/get-organization.usecase';
import { CreateOrganizationUseCase } from '../../application/organization/create-organization.usecase';
import { UpdateOrganizationUseCase } from '../../application/organization/update-organization.usecase';
import { DeleteOrganizationUseCase } from '../../application/organization/delete-organization.usecase';
import { OrganizationRepositoryImpl } from '../../infrastructure/persistence/organization.repository.impl';
import { ORGANIZATION_REPOSITORY } from '../../domain/organization/organization.repository';
import { BasicAuthGuard } from '../../infrastructure/auth/basic-auth.guard';
import { BasicAuthExceptionFilter } from '../../infrastructure/auth/basic-auth-exception.filter';
import { PrismaModule } from '../../infrastructure/persistence/prisma.module';
import { GetEmployeesUseCase } from '../../application/employee/get-employees.usecase';
import { GetEmployeeUseCase } from '../../application/employee/get-employee.usecase';
import { CreateEmployeeUseCase } from '../../application/employee/create-employee.usecase';
import { UpdateEmployeeUseCase } from '../../application/employee/update-employee.usecase';
import { DeleteEmployeeUseCase } from '../../application/employee/delete-employee.usecase';
import { GetStoresUseCase } from '../../application/store/get-stores.usecase';
import { EmployeeRepositoryImpl } from '../../infrastructure/persistence/employee.repository.impl';
import { EmployeeStoreRepositoryImpl } from '../../infrastructure/persistence/employee-store.repository.impl';
import { StoreRepositoryImpl } from '../../infrastructure/persistence/store.repository.impl';
import { EMPLOYEE_REPOSITORY } from '../../domain/employee/employee.repository';
import { EMPLOYEE_STORE_REPOSITORY } from '../../domain/employee-store';
import { STORE_REPOSITORY } from '../../domain/store/store.repository';

@Module({
  imports: [PrismaModule],
  controllers: [AdminController],
  providers: [
    BasicAuthGuard,
    {
      provide: APP_FILTER,
      useClass: BasicAuthExceptionFilter,
    },
    GetOrganizationsUseCase,
    GetOrganizationUseCase,
    CreateOrganizationUseCase,
    UpdateOrganizationUseCase,
    DeleteOrganizationUseCase,
    GetEmployeesUseCase,
    GetEmployeeUseCase,
    CreateEmployeeUseCase,
    UpdateEmployeeUseCase,
    DeleteEmployeeUseCase,
    GetStoresUseCase,
    {
      provide: ORGANIZATION_REPOSITORY,
      useClass: OrganizationRepositoryImpl,
    },
    {
      provide: EMPLOYEE_REPOSITORY,
      useClass: EmployeeRepositoryImpl,
    },
    {
      provide: EMPLOYEE_STORE_REPOSITORY,
      useClass: EmployeeStoreRepositoryImpl,
    },
    {
      provide: STORE_REPOSITORY,
      useClass: StoreRepositoryImpl,
    },
  ],
})
export class AdminModule {}
