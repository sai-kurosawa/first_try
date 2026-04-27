import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { UpdateOrganizationUseCase } from './update-organization.usecase';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('UpdateOrganizationUseCase', () => {
  let useCase: UpdateOrganizationUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UpdateOrganizationUseCase,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findById: jest.fn(),
            findByCode: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<UpdateOrganizationUseCase>(UpdateOrganizationUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should update organization', async () => {
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);
    organizationRepository.update.mockResolvedValue(undefined);

    const dto = {
      name: 'Updated Organization',
      isActive: false,
    };

    const result = await useCase.execute('org-1', dto);

    expect(result.name).toBe('Updated Organization');
    expect(result.isActive).toBe(false);
    expect(organizationRepository.findById).toHaveBeenCalledWith('org-1');
    expect(organizationRepository.update).toHaveBeenCalled();
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('org-1', { name: 'Updated' })).rejects.toThrow(NotFoundException);
    await expect(useCase.execute('org-1', { name: 'Updated' })).rejects.toThrow(
      'Organization not found',
    );
  });

  it('should throw ConflictException when code is changed to existing code', async () => {
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const existingOrg = Organization.reconstitute({
      id: 'org-2',
      code: 'org2',
      name: 'Existing Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);
    organizationRepository.findByCode.mockResolvedValue(existingOrg);

    await expect(useCase.execute('org-1', { code: 'org2' })).rejects.toThrow(ConflictException);
    await expect(useCase.execute('org-1', { code: 'org2' })).rejects.toThrow(
      'Organization with this code already exists',
    );
  });

  it('should not check code conflict when code is not changed', async () => {
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);
    organizationRepository.update.mockResolvedValue(undefined);

    await useCase.execute('org-1', { name: 'Updated' });

    expect(organizationRepository.findByCode).not.toHaveBeenCalled();
  });

  it('should handle updated organization with undefined dates', async () => {
    // createdAt/updatedAtがundefinedの場合のフォールバックロジックをテスト
    const organization = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Test Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findById.mockResolvedValue(organization);
    organizationRepository.update.mockResolvedValue(undefined);

    const updated = organization.update({ name: 'Updated' });

    // getterをスパイしてundefinedを返す
    jest.spyOn(updated, 'createdAt', 'get').mockReturnValue(undefined as any);
    jest.spyOn(updated, 'updatedAt', 'get').mockReturnValue(undefined as any);

    // update()メソッドをスパイして、モックされたupdatedを返す
    const updateSpy = jest.spyOn(organization, 'update');
    updateSpy.mockReturnValue(updated);

    const result = await useCase.execute('org-1', { name: 'Updated' });

    // フォールバックロジックにより、新しいDateが設定される
    expect(result.createdAt).toBeDefined();
    expect(result.updatedAt).toBeDefined();

    updateSpy.mockRestore();
  });
});
