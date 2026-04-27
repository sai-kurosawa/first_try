import { Category } from './category.entity';

export interface CategoryFilter {
  name?: string;
  q?: string;
  storeId?: string;
  storeIds?: string[];
}

export interface CategoryRepository {
  create(category: Category): Promise<void>;
  update(category: Category): Promise<void>;
  findById(id: string): Promise<Category | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: CategoryFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Category[], number]>;
  findByNameAndOrganizationIdAndStoreId(
    name: string,
    organizationId: string,
    storeId: string,
  ): Promise<Category | null>;
  delete(id: string): Promise<void>;
}

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');
