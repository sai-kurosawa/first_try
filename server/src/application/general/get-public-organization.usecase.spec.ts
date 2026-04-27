import { Test, TestingModule } from '@nestjs/testing';
import { GetPublicOrganizationUseCase } from './get-public-organization.usecase';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { Organization } from '../../domain/organization/organization.entity';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('GetPublicOrganizationUseCase', () => {
  let useCase: GetPublicOrganizationUseCase;
  let organizationRepository: jest.Mocked<OrganizationRepository>;

  const mockOrganizationCode = 'org-code';

  beforeEach(async () => {
    const mockOrganization = Organization.reconstitute({
      id: 'org-123',
      code: mockOrganizationCode,
      name: 'Test Org',
      logo: 'https://example.com/logo.png',
      siteName: 'Test Site',
      description: 'Test description',
      imageUrl: 'https://example.com/image.png',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPublicOrganizationUseCase,
        { provide: ORGANIZATION_REPOSITORY, useValue: mockOrganizationRepository },
      ],
    }).compile();

    useCase = module.get<GetPublicOrganizationUseCase>(GetPublicOrganizationUseCase);
    organizationRepository = module.get(ORGANIZATION_REPOSITORY);
  });

  it('should return public organization info', async () => {
    const result = await useCase.execute(mockOrganizationCode);

    expect(organizationRepository.findByCode).toHaveBeenCalledWith(mockOrganizationCode);
    expect(result.id).toBe('org-123');
    expect(result.code).toBe(mockOrganizationCode);
    expect(result.name).toBe('Test Org');
    expect(result.logo).toBe('https://example.com/logo.png');
    expect(result.siteName).toBe('Test Site');
    expect(result.description).toBe('Test description');
    expect(result.imageUrl).toBe('https://example.com/image.png');
  });

  it('should throw NotFoundException when organization not found', async () => {
    organizationRepository.findByCode.mockResolvedValue(null);

    await expect(useCase.execute('non-existent')).rejects.toThrow(NotFoundException);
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

    await expect(useCase.execute(mockOrganizationCode)).rejects.toThrow(ForbiddenException);
  });

  it('should return undefined for optional fields when not set', async () => {
    const minimalOrg = Organization.reconstitute({
      id: 'org-456',
      code: 'minimal',
      name: 'Minimal Org',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    organizationRepository.findByCode.mockResolvedValue(minimalOrg);

    const result = await useCase.execute('minimal');

    expect(result.name).toBe('Minimal Org');
    expect(result.logo).toBeUndefined();
    expect(result.siteName).toBeUndefined();
    expect(result.description).toBeUndefined();
    expect(result.imageUrl).toBeUndefined();
  });
});
