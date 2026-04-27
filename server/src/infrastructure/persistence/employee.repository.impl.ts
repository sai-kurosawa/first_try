import { Injectable, Logger } from '@nestjs/common';
import {
  EmployeeRepository,
  EmployeeWithStores,
  EmployeeFilter,
} from '@domain/employee/employee.repository';
import { Employee } from '@domain/employee/employee.entity';
import { Email } from '@domain/employee/email.vo';
import { Password } from '@domain/employee/password.vo';
import { EmployeeName } from '@domain/employee/employee-name.vo';
import { PrismaService } from './prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class EmployeeRepositoryImpl implements EmployeeRepository {
  private readonly logger = new Logger(EmployeeRepositoryImpl.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(employee: Employee): Promise<void> {
    this.logger.log(
      `Creating employee - id: ${employee.id}, email: ${employee.email.value}, organizationId: ${employee.organizationId}`,
    );

    try {
      await this.prisma.employee.create({
        data: {
          id: employee.id,
          name: employee.name.value,
          email: employee.email.value,
          password: employee.password.value,
          organizationId: employee.organizationId,
          isActive: employee.isActive,
          isOwner: employee.isOwner,
          createdAt: employee.createdAt,
          updatedAt: employee.updatedAt,
        },
      });
      this.logger.log(`Employee created successfully - id: ${employee.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to create employee - id: ${employee.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async update(employee: Employee): Promise<void> {
    this.logger.debug(`Updating employee - id: ${employee.id}, email: ${employee.email.value}`);

    try {
      await this.prisma.employee.update({
        where: { id: employee.id },
        data: {
          name: employee.name.value,
          email: employee.email.value,
          password: employee.password.value,
          isActive: employee.isActive,
          isOwner: employee.isOwner,
          updatedAt: employee.updatedAt,
        },
      });
      this.logger.debug(`Employee updated successfully - id: ${employee.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to update employee - id: ${employee.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findById(id: string): Promise<Employee | null> {
    this.logger.debug(`Finding employee by id: ${id}`);

    try {
      const employee = await this.prisma.employee.findUnique({
        where: { id },
      });

      if (!employee) {
        this.logger.debug(`Employee not found - id: ${id}`);
        return null;
      }

      this.logger.debug(`Employee found - id: ${id}`);
      return this.toDomain(employee);
    } catch (error) {
      this.logger.error(
        `Database error while finding employee - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findByIdWithStores(id: string): Promise<EmployeeWithStores | null> {
    this.logger.debug(`Finding employee with stores by id: ${id}`);

    try {
      const employee = await this.prisma.employee.findUnique({
        where: { id },
        include: {
          stores: true,
        },
      });

      if (!employee) {
        this.logger.debug(`Employee not found - id: ${id}`);
        return null;
      }

      this.logger.debug(
        `Employee found with stores - id: ${id}, storeIds: ${JSON.stringify(employee.stores.map((s) => s.storeId))}`,
      );
      return {
        employee: this.toDomain(employee),
        storeIds: employee.stores.map((s) => s.storeId),
      };
    } catch (error) {
      this.logger.error(
        `Database error while finding employee with stores - id: ${id}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findByEmail(email: Email, organizationId: string): Promise<Employee | null> {
    this.logger.debug(
      `Finding employee by email: ${email.value}, organizationId: ${organizationId}`,
    );

    try {
      const employee = await this.prisma.employee.findFirst({
        where: {
          email: email.value,
          organizationId,
        },
      });

      if (!employee) {
        this.logger.debug(
          `Employee not found - email: ${email.value}, organizationId: ${organizationId}`,
        );
        return null;
      }

      this.logger.debug(`Employee found - email: ${email.value}, id: ${employee.id}`);
      return this.toDomain(employee);
    } catch (error) {
      this.logger.error(
        `Database error while finding employee by email - email: ${email.value}, organizationId: ${organizationId}`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  async findAllByOrganizationId(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: EmployeeFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[Employee[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where = this.buildWhereClause(organizationId, filter);

    const [employees, total] = await this.prisma.$transaction([
      this.prisma.employee.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return [employees.map((employee) => this.toDomain(employee)), total];
  }

  async findAllByOrganizationIdWithStores(
    organizationId: string,
    params?: {
      skip?: number;
      take?: number;
      filter?: EmployeeFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<[EmployeeWithStores[], number]> {
    const { skip, take, filter, orderBy } = params || {};

    const where = this.buildWhereClause(organizationId, filter);

    const [employees, total] = await this.prisma.$transaction([
      this.prisma.employee.findMany({
        where,
        skip,
        take,
        orderBy: orderBy || { createdAt: 'desc' },
        include: {
          stores: true,
        },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return [
      employees.map((employee) => ({
        employee: this.toDomain(employee),
        storeIds: employee.stores.map((s) => s.storeId),
      })),
      total,
    ];
  }

  private buildWhereClause(
    organizationId: string,
    filter?: EmployeeFilter,
  ): Prisma.EmployeeWhereInput {
    const where: Prisma.EmployeeWhereInput = { organizationId };

    if (filter?.q) {
      where.OR = [{ name: { contains: filter.q } }, { email: { contains: filter.q } }];
    } else {
      if (filter?.name) {
        where.name = { contains: filter.name };
      }

      if (filter?.email) {
        where.email = { contains: filter.email };
      }
    }

    if (filter?.isActive !== undefined) {
      where.isActive = filter.isActive;
    }

    return where;
  }

  async findAllWithStores(organizationId: string): Promise<EmployeeWithStores[]> {
    const employees = await this.prisma.employee.findMany({
      where: {
        organizationId: organizationId,
      },
      include: {
        stores: true,
      },
    });

    return employees.map((employee) => ({
      employee: this.toDomain(employee),
      storeIds: employee.stores.map((s) => s.storeId),
    }));
  }

  async delete(id: string): Promise<void> {
    await this.prisma.employee.delete({
      where: { id },
    });
  }

  private toDomain(prismaEmployee: {
    id: string;
    name: string;
    email: string;
    password: string;
    organizationId: string;
    isActive: boolean;
    isOwner: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): Employee {
    return Employee.reconstitute({
      id: prismaEmployee.id,
      name: EmployeeName.create(prismaEmployee.name),
      email: Email.create(prismaEmployee.email),
      password: Password.createFromHash(prismaEmployee.password),
      organizationId: prismaEmployee.organizationId,
      isActive: prismaEmployee.isActive,
      isOwner: prismaEmployee.isOwner,
      createdAt: prismaEmployee.createdAt,
      updatedAt: prismaEmployee.updatedAt,
    });
  }
}
