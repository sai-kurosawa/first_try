import { EmployeeStore } from './employee-store.entity';

export interface EmployeeStoreRepository {
  create(employeeStore: EmployeeStore): Promise<void>;
  update(employeeStore: EmployeeStore): Promise<void>;
  findByEmployeeId(employeeId: string): Promise<EmployeeStore[]>;
  findByStoreId(storeId: string): Promise<EmployeeStore[]>;
  findByEmployeeIdAndStoreId(employeeId: string, storeId: string): Promise<EmployeeStore | null>;
  deleteByEmployeeId(employeeId: string): Promise<void>;
  deleteByEmployeeIdAndStoreId(employeeId: string, storeId: string): Promise<void>;
}

export const EMPLOYEE_STORE_REPOSITORY = Symbol('EMPLOYEE_STORE_REPOSITORY');
