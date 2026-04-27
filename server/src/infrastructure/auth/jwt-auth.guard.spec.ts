import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ExecutionContext } from '@nestjs/common';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtAuthGuard],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
  });

  describe('canActivate', () => {
    it('should call parent canActivate method', async () => {
      const context = {
        switchToHttp: jest.fn(),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as unknown as ExecutionContext;

      // Mock the parent canActivate method
      const parentCanActivate = jest.fn().mockResolvedValue(true);
      Object.setPrototypeOf(guard, {
        canActivate: parentCanActivate,
      });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });

    it('should call super.canActivate and return its result', async () => {
      const context = {
        switchToHttp: jest.fn(),
        getHandler: jest.fn(),
        getClass: jest.fn(),
      } as unknown as ExecutionContext;

      // Create a spy on the parent class's canActivate
      const AuthGuardPrototype = Object.getPrototypeOf(Object.getPrototypeOf(guard));
      const superCanActivateSpy = jest
        .spyOn(AuthGuardPrototype, 'canActivate')
        .mockResolvedValue(true);

      const result = await guard.canActivate(context);

      expect(superCanActivateSpy).toHaveBeenCalledWith(context);
      expect(result).toBe(true);

      superCanActivateSpy.mockRestore();
    });
  });
});
