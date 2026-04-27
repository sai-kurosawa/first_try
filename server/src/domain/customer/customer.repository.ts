import { Customer } from './customer.entity';

export interface CustomerRepository {
  save(customer: Customer): Promise<Customer>;
  findById(id: string): Promise<Customer | null>;
  findByEmail(email: string, organizationId: string): Promise<Customer | null>;
  existsBannedByEmail(email: string, organizationId: string): Promise<boolean>;
}

export const CUSTOMER_REPOSITORY = Symbol('CUSTOMER_REPOSITORY');
