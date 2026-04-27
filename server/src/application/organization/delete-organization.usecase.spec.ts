import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DeleteOrganizationUseCase } from './delete-organization.usecase';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('DeleteOrganizationUseCase', () => {
  let useCase: DeleteOrganizationUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeleteOrganizationUseCase,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findById: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<DeleteOrganizationUseCase>(DeleteOrganizationUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should delete organization', async () => {
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);
    organizationRepository.delete.mockResolvedValue(undefined);

    await useCase.execute('org-1');

    expect(organizationRepository.findById).toHaveBeenCalledWith('org-1');
    expect(organizationRepository.delete).toHaveBeenCalledWith('org-1');
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('org-1')).rejects.toThrow(NotFoundException);
    await expect(useCase.execute('org-1')).rejects.toThrow('Organization not found');
  });
});
