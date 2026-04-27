import { Injectable } from '@nestjs/common';
import { CustomerRepository } from '../../domain/customer/customer.repository';
import { Customer, CustomerStatus } from '../../domain/customer/customer.entity';
import { PrismaService } from './prisma.service';
import { Customer as PrismaCustomer } from '@prisma/client';

@Injectable()
export class CustomerRepositoryImpl implements CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(customer: Customer): Promise<Customer> {
    const existing = await this.prisma.customer.findUnique({
      where: { id: customer.id },
    });

    const data = {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      nameKana: customer.nameKana,
      gender: customer.gender,
      birthDate: customer.birthDate,
      age: customer.age,
      status: customer.status,
      storeId: customer.storeId,
      organizationId: customer.organizationId,
      updatedAt: customer.updatedAt,
    };

    if (existing) {
      const updated = await this.prisma.customer.update({
        where: { id: customer.id },
        data,
      });
      return this.toDomain(updated);
    } else {
      const created = await this.prisma.customer.create({
        data: {
          id: customer.id,
          createdAt: customer.createdAt,
          ...data,
        },
      });
      return this.toDomain(created);
    }
  }

  async findById(id: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });
    return customer ? this.toDomain(customer) : null;
  }

  async findByEmail(email: string, organizationId: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findFirst({
      where: { email, organizationId },
    });
    return customer ? this.toDomain(customer) : null;
  }

  async existsBannedByEmail(email: string, organizationId: string): Promise<boolean> {
    const count = await this.prisma.customer.count({
      where: { email, organizationId, status: 'BANNED' },
    });
    return count > 0;
  }

  private toDomain(prismaCustomer: PrismaCustomer): Customer {
    return Customer.reconstitute({
      id: prismaCustomer.id,
      name: prismaCustomer.name,
      email: prismaCustomer.email,
      organizationId: prismaCustomer.organizationId,
      storeId: prismaCustomer.storeId,
      status: prismaCustomer.status as CustomerStatus,
      phone: prismaCustomer.phone ?? undefined,
      nameKana: prismaCustomer.nameKana ?? undefined,
      gender: prismaCustomer.gender ?? undefined,
      birthDate: prismaCustomer.birthDate ?? undefined,
      age: prismaCustomer.age ?? undefined,
      createdAt: prismaCustomer.createdAt,
      updatedAt: prismaCustomer.updatedAt,
    });
  }
}
