import { Course } from './course.entity';

export interface CourseFilter {
  name?: string;
  isActive?: boolean;
  q?: string;
  storeId?: string;
  storeIds?: string[];
}

export interface CourseRepository {
  create(course: Course): Promise<Course>;
  update(course: Course): Promise<Course>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Course | null>;
  findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: CourseFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[(Course & { categoryName?: string; storeName?: string })[], number]>;
}

export const COURSE_REPOSITORY = Symbol('COURSE_REPOSITORY');
