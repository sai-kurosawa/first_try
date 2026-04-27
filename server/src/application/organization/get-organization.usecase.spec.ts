import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetOrganizationUseCase } from './get-organization.usecase';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('GetOrganizationUseCase', () => {
  let useCase: GetOrganizationUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetOrganizationUseCase,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<GetOrganizationUseCase>(GetOrganizationUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should return organization', async () => {
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Organization 1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);

    const result = await useCase.execute('org-1');

    expect(result.id).toBe('org-1');
    expect(result.code).toBe('org1');
    expect(organizationRepository.findById).toHaveBeenCalledWith('org-1');
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('org-1')).rejects.toThrow(NotFoundException);
    await expect(useCase.execute('org-1')).rejects.toThrow('Organization not found');
  });

  it('should handle organization with undefined dates', async () => {
    // createdAt/updatedAtがundefinedの場合のフォールバックロジックをテスト
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Organization 1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // getterをスパイしてundefinedを返す
    jest.spyOn(organization, 'createdAt', 'get').mockReturnValue(undefined as any);
    jest.spyOn(organization, 'updatedAt', 'get').mockReturnValue(undefined as any);

    organizationRepository.findById.mockResolvedValue(organization);

    const result = await useCase.execute('org-1');

    // フォールバックロジックにより、新しいDateが設定される
    expect(result.createdAt).toBeDefined();
    expect(result.updatedAt).toBeDefined();
  });
});
