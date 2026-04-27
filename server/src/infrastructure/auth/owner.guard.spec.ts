import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { OwnerGuard } from './owner.guard';
import { RequestWithOrganization } from './organization.guard';

describe('OwnerGuard', () => {
  let guard: OwnerGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OwnerGuard],
    }).compile();

    guard = module.get<OwnerGuard>(OwnerGuard);
  });

  function createMockExecutionContext(isOwner: boolean): ExecutionContext {
    const request: Partial<RequestWithOrganization> = {
      user: {
        employeeId: 'employee-1',
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: ['store-1'],
        isOwner,
      },
    };
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;
  }

  describe('canActivate', () => {
    it('should allow access when user is owner', () => {
      const context = createMockExecutionContext(true);

      const result = guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should throw ForbiddenException when user is not owner', () => {
      const context = createMockExecutionContext(false);

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
      expect(() => guard.canActivate(context)).toThrow(
        'Only organization owners can perform this action',
      );
    });

    it('should throw ForbiddenException when isOwner is undefined', () => {
      const request: Partial<RequestWithOrganization> = {
        user: {
          employeeId: 'employee-1',
          email: 'test@example.com',
          organizationId: 'org-1',
          storeIds: ['store-1'],
          isOwner: undefined as any,
        },
      };
      const context = {
        switchToHttp: () => ({
          getRequest: () => request,
        }),
      } as unknown as ExecutionContext;

      expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    });
  });
});
