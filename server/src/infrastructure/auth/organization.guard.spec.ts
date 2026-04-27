import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, NotFoundException, ForbiddenException } from '@nestjs/common';
import { OrganizationGuard } from './organization.guard';
import { ORGANIZATION_REPOSITORY } from '@domain/organization/organization.repository';
import { Organization } from '@domain/organization/organization.entity';

describe('OrganizationGuard', () => {
  let guard: OrganizationGuard;
  let organizationRepository: any;

  const mockOrganization = Organization.reconstitute({
    id: 'org-1',
    code: 'org-code',
    name: 'Test Org',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockInactiveOrganization = Organization.reconstitute({
    id: 'org-2',
    code: 'org-inactive',
    name: 'Inactive Org',
    isActive: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(async () => {
    organizationRepository = {
      findByCode: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrganizationGuard,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: organizationRepository,
        },
      ],
    }).compile();

    guard = module.get<OrganizationGuard>(OrganizationGuard);
  });

  function createMockExecutionContext(
    params: Record<string, string> = {},
    user?: {
      employeeId: string;
      email: string;
      organizationId: string;
      storeIds: string[];
      isOwner: boolean;
    },
  ): ExecutionContext {
    const request = {
      params,
      user,
    };
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  describe('canActivate', () => {
    it('should allow access when organization exists and user belongs to it', async () => {
      organizationRepository.findByCode.mockResolvedValue(mockOrganization);

      const context = createMockExecutionContext(
        { organizationCode: 'org-code' },
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: [],
          isOwner: false,
        },
      );

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(organizationRepository.findByCode).toHaveBeenCalledWith('org-code');
    });

    it('should throw NotFoundException when organizationCode is missing', async () => {
      const context = createMockExecutionContext(
        {},
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: [],
          isOwner: false,
        },
      );

      await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
      await expect(guard.canActivate(context)).rejects.toThrow('Organization code is required');
    });

    it('should throw NotFoundException when organization is not found', async () => {
      organizationRepository.findByCode.mockResolvedValue(null);

      const context = createMockExecutionContext(
        { organizationCode: 'non-existent' },
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: [],
          isOwner: false,
        },
      );

      await expect(guard.canActivate(context)).rejects.toThrow(NotFoundException);
      await expect(guard.canActivate(context)).rejects.toThrow('Organization not found');
    });

    it('should throw ForbiddenException when organization is inactive', async () => {
      organizationRepository.findByCode.mockResolvedValue(mockInactiveOrganization);

      const context = createMockExecutionContext(
        { organizationCode: 'org-inactive' },
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-2',
          storeIds: [],
          isOwner: false,
        },
      );

      await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
      await expect(guard.canActivate(context)).rejects.toThrow('Organization is inactive');
    });

    it('should throw ForbiddenException when user does not belong to organization', async () => {
      organizationRepository.findByCode.mockResolvedValue(mockOrganization);

      const context = createMockExecutionContext(
        { organizationCode: 'org-code' },
        {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'different-org',
          storeIds: [],
          isOwner: false,
        },
      );

      await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
      await expect(guard.canActivate(context)).rejects.toThrow(
        'You do not have access to this organization',
      );
    });

    it('should allow access when user organizationId is not set', async () => {
      organizationRepository.findByCode.mockResolvedValue(mockOrganization);

      const context = createMockExecutionContext({ organizationCode: 'org-code' }, undefined);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should attach organization to request', async () => {
      organizationRepository.findByCode.mockResolvedValue(mockOrganization);

      const request = {
        params: { organizationCode: 'org-code' },
        user: {
          employeeId: 'emp-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: [],
          isOwner: false,
        },
        organization: undefined as Organization | undefined,
      };

      const context = {
        switchToHttp: () => ({
          getRequest: () => request,
        }),
      } as unknown as ExecutionContext;

      await guard.canActivate(context);

      expect(request.organization).toBe(mockOrganization);
    });
  });
});
