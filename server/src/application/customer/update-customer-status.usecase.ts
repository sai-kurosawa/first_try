import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { UpdateCustomerStatusDto } from './dto/update-customer-status.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { CustomerStatus } from '../../domain/customer/customer.entity';

@Injectable()
export class UpdateCustomerStatusUseCase {
  private readonly logger = new Logger(UpdateCustomerStatusUseCase.name);

  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    customerId: string,
    dto: UpdateCustomerStatusDto,
    user: UserContext,
  ): Promise<{ id: string; status: CustomerStatus }> {
    this.logger.log(
      `Updating customer status - customerId: ${customerId}, status: ${dto.status}, employeeId: ${user.employeeId}`,
    );

    const customer = await this.customerRepository.findById(customerId);
    if (!customer || customer.organizationId !== user.organizationId) {
      throw new NotFoundException('Customer not found');
    }

    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);
    if (storeIds.length === 0 || !storeIds.includes(customer.storeId)) {
      throw new NotFoundException('Customer not found');
    }

    const updatedCustomer = customer.updateStatus(dto.status);
    await this.customerRepository.save(updatedCustomer);

    this.logger.log(
      `Customer status updated - customerId: ${customerId}, from: ${customer.status} to: ${updatedCustomer.status}`,
    );

    return { id: updatedCustomer.id, status: updatedCustomer.status };
  }
}
