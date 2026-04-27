import { Store } from './store.entity';

export interface StoreFilter {
  name?: string;
  isActive?: boolean;
  q?: string;
}

export interface StoreRepository {
  create(store: Store): Promise<void>;
  update(store: Store): Promise<void>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Store | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: StoreFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Store[], number]>;
  findByCode(code: string, organizationId: string): Promise<Store | null>;
}

export const STORE_REPOSITORY = Symbol('STORE_REPOSITORY');
