import { Test, TestingModule } from '@nestjs/testing';
import { ValidateEmailUseCase } from './validate-email.usecase';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('ValidateEmailUseCase', () => {
  let useCase: ValidateEmailUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;
  let customerRepository: jest.Mocked<CustomerRepository>;

  const mockOrganizationCode = 'org-code';

  beforeEach(async () => {
    const mockOrganization = Organization.reconstitute({
      id: 'org-123',
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockOrganizationRepository: jest.Mocked<OrganizationRepository> = {
      findByCode: jest.fn().mockResolvedValue(mockOrganization),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const mockCustomerRepository: jest.Mocked<CustomerRepository> = {
      save: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      existsBannedByEmail: jest.fn().mockResolvedValue(false),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ValidateEmailUseCase,
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
        { provide: CUSTOMER_REPOSITORY, useValue: mockCustomerRepository },
      ],
    }).compile();

    useCase = module.get<ValidateEmailUseCase>(ValidateEmailUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
    customerRepository = module.get(CUSTOMER_REPOSITORY);
  });

  it('should return isBanned false when email is not banned', async () => {
    customerRepository.existsBannedByEmail.mockResolvedValue(false);

    const result = await useCase.execute(mockOrganizationCode, 'user@example.com');

    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(customerRepository.existsBannedByEmail).toHaveBeenCalledWith(
      'user@example.com',
      'org-123',
    );
    expect(result).toEqual({ isBanned: false });
  });

  it('should return isBanned true when email is banned', async () => {
    customerRepository.existsBannedByEmail.mockResolvedValue(true);

    const result = await useCase.execute(mockOrganizationCode, 'banned@example.com');

    expect(customerRepository.existsBannedByEmail).toHaveBeenCalledWith(
      'banned@example.com',
      'org-123',
    );
    expect(result).toEqual({ isBanned: true });
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('non-existent', 'user@example.com')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should throw ForbiddenException when organization is inactive', async () => {
    const inactiveOrg = Organization.reconstitute({
      id: 'org-123',
      code: mockOrganizationCode,
      name: 'Test Org',
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    organizationRepository.findByCode.mockResolvedValue(inactiveOrg);

    await expect(useCase.execute(mockOrganizationCode, 'user@example.com')).rejects.toThrow(
      ForbiddenException,
    );
  });
});
