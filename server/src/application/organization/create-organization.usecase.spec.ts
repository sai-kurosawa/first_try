import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { CreateOrganizationUseCase } from './create-organization.usecase';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('CreateOrganizationUseCase', () => {
  let useCase: CreateOrganizationUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateOrganizationUseCase,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findByCode: jest.fn(),
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<CreateOrganizationUseCase>(CreateOrganizationUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should create organization', async () => {
    const dto = {
      code: 'org1',
      name: 'Test Organization',
      email: 'test@example.com',
      isActive: true,
    };

    organizationRepository.findByCode.mockResolvedValue(null);
    organizationRepository.create.mockResolvedValue(undefined);

    const result = await useCase.execute(dto);

    expect(result.code).toBe('org1');
    expect(result.name).toBe('Test Organization');
    expect(organizationRepository.findByCode).toHaveBeenCalledWith('org1');
    expect(organizationRepository.create).toHaveBeenCalled();
  });

  it('should throw ConflictException when code already exists', async () => {
    const dto = {
      code: 'org1',
      name: 'Test Organization',
    };

    const existingOrg = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Existing Organization',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    organizationRepository.findByCode.mockResolvedValue(existingOrg);

    await expect(useCase.execute(dto)).rejects.toThrow(ConflictException);
    await expect(useCase.execute(dto)).rejects.toThrow(
      'Organization with this code already exists',
    );
  });

  it('should handle organization with undefined dates', async () => {
    // Organization.create()は常に日付を設定するため、getterをスパイしてundefinedを返すようにする
    const dto = {
      code: 'org1',
      name: 'Test Organization',
    };

    organizationRepository.findByCode.mockResolvedValue(null);

    // Organization.create()をスパイして、createdAt/updatedAtがundefinedのインスタンスを返す
    const createSpy = jest.spyOn(Organization, 'create');
    const mockOrg = Organization.create(dto);
    createSpy.mockReturnValueOnce(mockOrg);

    // getterをスパイしてundefinedを返す
    jest.spyOn(mockOrg, 'createdAt', 'get').mockReturnValue(undefined as any);
    jest.spyOn(mockOrg, 'updatedAt', 'get').mockReturnValue(undefined as any);

    organizationRepository.create.mockResolvedValue(undefined);

    const result = await useCase.execute(dto);

    // フォールバックロジックにより、新しいDateが設定される
    expect(result.createdAt).toBeDefined();
    expect(result.updatedAt).toBeDefined();

    createSpy.mockRestore();
  });
});
