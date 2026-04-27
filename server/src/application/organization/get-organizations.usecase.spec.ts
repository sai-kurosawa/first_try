import { Test, TestingModule } from '@nestjs/testing';
import { GetOrganizationsUseCase } from './get-organizations.usecase';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';

describe('GetOrganizationsUseCase', () => {
  let useCase: GetOrganizationsUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetOrganizationsUseCase,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<GetOrganizationsUseCase>(GetOrganizationsUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should return organizations', async () => {
    const organizations = [
      Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Organization 1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];

    organizationRepository.findAll.mockResolvedValue([organizations, 1]);

    const result = await useCase.execute();

    expect(result.items).toHaveLength(1);
    expect(result.total).toBe(1);
    expect(result.items[0].code).toBe('org1');
  });

  it('should return organizations with pagination', async () => {
    const organizations = [
      Organization.reconstitute({
        id: 'org-1',
        code: 'org1',
        name: 'Organization 1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ];

    organizationRepository.findAll.mockResolvedValue([organizations, 1]);

    const result = await useCase.execute({
      skip: 0,
      take: 10,
      filter: { name: 'Test' },
      orderBy: { createdAt: 'desc' },
    });

    expect(organizationRepository.findAll).toHaveBeenCalledWith({
      skip: 0,
      take: 10,
      filter: { name: 'Test' },
      orderBy: { createdAt: 'desc' },
    });
    expect(result.items).toHaveLength(1);
  });

  it('should handle organizations with undefined dates', async () => {
    // createdAt/updatedAtがundefinedの場合のフォールバックロジックをテスト
    const org1 = Organization.reconstitute({
      id: 'org-1',
      code: 'org1',
      name: 'Organization 1',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // getterをスパイしてundefinedを返す
    jest.spyOn(org1, 'createdAt', 'get').mockReturnValue(undefined as any);
    jest.spyOn(org1, 'updatedAt', 'get').mockReturnValue(undefined as any);

    organizationRepository.findAll.mockResolvedValue([[org1], 1]);

    const result = await useCase.execute();

    // フォールバックロジックにより、新しいDateが設定される
    expect(result.items[0].createdAt).toBeDefined();
    expect(result.items[0].updatedAt).toBeDefined();
  });
});
