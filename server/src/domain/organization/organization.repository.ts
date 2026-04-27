import { Organization } from './organization.entity';

export interface OrganizationFilter {
  name?: string;
  isActive?: boolean;
}

export interface OrganizationRepository {
  findByCode(code: string): Promise<Organization | null>;
  findById(id: string): Promise<Organization | null>;
  findAll(params?: {
    skip?: number;
    take?: number;
    filter?: OrganizationFilter;
    orderBy?: { [key: string]: 'asc' | 'desc' };
  }): Promise<[Organization[], number]>;
  create(organization: Organization): Promise<void>;
  update(organization: Organization): Promise<void>;
  delete(id: string): Promise<void>;
}

export const ORGANIZATION_REPOSITORY = Symbol('ORGANIZATION_REPOSITORY');
