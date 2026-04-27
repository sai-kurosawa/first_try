import { Employee } from './employee.entity';
import { Email } from './email.vo';

export interface EmployeeWithStores {
  employee: Employee;
  storeIds: string[];
}

export interface EmployeeFilter {
  name?: string;
  email?: string;
  isActive?: boolean;
  q?: string;
}

export interface EmployeeRepository {
  create(employee: Employee): Promise<void>;
  update(employee: Employee): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Employee | null>;
  findByIdWithStores(id: string): Promise<EmployeeWithStores | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: EmployeeFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Employee[], number]>;
  /**
   * ページネーション・フィルタリング対応の店舗情報付き従業員一覧取得
   * N+1問題を回避するため、JOINで一括取得
   */
  findAllByOrganizationIdWithStores(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: EmployeeFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[EmployeeWithStores[], number]>;
  findByEmail(email: Email, organizationId: string): Promise<Employee | null>;
  findAllWithStores(organizationId: string): Promise<EmployeeWithStores[]>;
}

export const EMPLOYEE_REPOSITORY = Symbol('EMPLOYEE_REPOSITORY');
