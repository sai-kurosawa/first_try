import { Injectable } from '@nestjs/common';
import { EmployeeStoreRepository, EmployeeStore } from '../../domain/employee-store';
import { PrismaService } from './prisma.service';

@Injectable()
export class EmployeeStoreRepositoryImpl implements EmployeeStoreRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(employeeStore: EmployeeStore): Promise<void> {
    await this.prisma.employeeStore.create({
      data: {
        id: employeeStore.id,
        employeeId: employeeStore.employeeId,
        storeId: employeeStore.storeId,
        organizationId: employeeStore.organizationId,
        createdAt: employeeStore.createdAt,
        updatedAt: employeeStore.updatedAt,
      },
    });
  }

  async update(employeeStore: EmployeeStore): Promise<void> {
    await this.prisma.employeeStore.update({
      where: {
        employeeId_storeId: {
          employeeId: employeeStore.employeeId,
          storeId: employeeStore.storeId,
        },
      },
      data: {
        updatedAt: employeeStore.updatedAt,
      },
    });
  }

  async findByEmployeeId(employeeId: string): Promise<EmployeeStore[]> {
    const records = await this.prisma.employeeStore.findMany({
      where: { employeeId },
    });

    return records.map((record) => this.toDomain(record));
  }

  async findByStoreId(storeId: string): Promise<EmployeeStore[]> {
    const records = await this.prisma.employeeStore.findMany({
      where: { storeId },
    });

    return records.map((record) => this.toDomain(record));
  }

  async findByEmployeeIdAndStoreId(
    employeeId: string,
    storeId: string,
  ): Promise<EmployeeStore | null> {
    const record = await this.prisma.employeeStore.findUnique({
      where: {
        employeeId_storeId: {
          employeeId,
          storeId,
        },
      },
    });

    return record ? this.toDomain(record) : null;
  }

  async deleteByEmployeeId(employeeId: string): Promise<void> {
    await this.prisma.employeeStore.deleteMany({
      where: { employeeId },
    });
  }

  async deleteByEmployeeIdAndStoreId(employeeId: string, storeId: string): Promise<void> {
    await this.prisma.employeeStore.delete({
      where: {
        employeeId_storeId: {
          employeeId,
          storeId,
        },
      },
    });
  }

  private toDomain(prismaRecord: {
    id: string;
    employeeId: string;
    storeId: string;
    organizationId: string;
    createdAt: Date;
    updatedAt: Date;
  }): EmployeeStore {
    return EmployeeStore.reconstitute({
      id: prismaRecord.id,
      employeeId: prismaRecord.employeeId,
      storeId: prismaRecord.storeId,
      organizationId: prismaRecord.organizationId,
      createdAt: prismaRecord.createdAt,
      updatedAt: prismaRecord.updatedAt,
    });
  }
}
