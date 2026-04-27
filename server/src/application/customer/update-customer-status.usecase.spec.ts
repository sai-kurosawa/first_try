import { NotFoundException } from '@nestjs/common';
import { UpdateCustomerStatusUseCase } from './update-customer-status.usecase';
import { Customer, CustomerStatus } from '../../domain/customer/customer.entity';

describe('UpdateCustomerStatusUseCase', () => {
  let useCase: UpdateCustomerStatusUseCase;
  let mockCustomerRepository: {
    findById: jest.Mock;
    save: jest.Mock;
  };
  let mockStoreAccessService: {
    getEffectiveStoreIds: jest.Mock;
  };

  const mockUser = {
    employeeId: 'emp-123',
    email: 'test@example.com',
    organizationId: 'org-123',
    storeIds: ['store-123'],
    isOwner: false,
  };

  beforeEach(() => {
    mockCustomerRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };
    mockStoreAccessService = {
      getEffectiveStoreIds: jest.fn(),
    };
    useCase = new UpdateCustomerStatusUseCase(
      mockCustomerRepository as any,
      mockStoreAccessService as any,
    );
  });

  it('should update customer status successfully', async () => {
    const customer = Customer.create({
      name: '山田太郎',
      email: 'yamada@example.com',
      organizationId: 'org-123',
      storeId: 'store-123',
    });

    mockCustomerRepository.findById.mockResolvedValue(customer);
    mockStoreAccessService.getEffectiveStoreIds.mockResolvedValue(['store-123']);
    mockCustomerRepository.save.mockImplementation((c) => Promise.resolve(c));

    const result = await useCase.execute(
      customer.id,
      { status: CustomerStatus.ENROLLED },
      mockUser,
    );

    expect(result.id).toBe(customer.id);
    expect(result.status).toBe(CustomerStatus.ENROLLED);
    expect(mockCustomerRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: customer.id,
        status: CustomerStatus.ENROLLED,
      }),
    );
  });

  it('should throw NotFoundException when customer not found', async () => {
    mockCustomerRepository.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('non-existent', { status: CustomerStatus.ENROLLED }, mockUser),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when organization mismatch', async () => {
    const customer = Customer.create({
      name: '山田太郎',
      email: 'yamada@example.com',
      organizationId: 'other-org',
      storeId: 'store-123',
    });

    mockCustomerRepository.findById.mockResolvedValue(customer);

    await expect(
      useCase.execute(customer.id, { status: CustomerStatus.ENROLLED }, mockUser),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when store access denied', async () => {
    const customer = Customer.create({
      name: '山田太郎',
      email: 'yamada@example.com',
      organizationId: 'org-123',
      storeId: 'store-999',
    });

    mockCustomerRepository.findById.mockResolvedValue(customer);
    mockStoreAccessService.getEffectiveStoreIds.mockResolvedValue(['store-123']);

    await expect(
      useCase.execute(customer.id, { status: CustomerStatus.ENROLLED }, mockUser),
    ).rejects.toThrow(NotFoundException);
  });
});
