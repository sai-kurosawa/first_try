import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { EMPLOYEE_REPOSITORY } from '@domain/employee/employee.repository';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let employeeRepository: any;

  beforeEach(async () => {
    employeeRepository = {
      findById: jest.fn(),
      findByIdWithStores: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: EMPLOYEE_REPOSITORY,
          useValue: employeeRepository,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  describe('validate', () => {
    it('should validate and return employee data', async () => {
      const payload = { sub: 'employee-1', email: 'test@example.com' };
      const employee = {
        id: 'employee-1',
        email: { value: 'test@example.com' },
        organizationId: 'org-1',
        isActive: true,
        isOwner: false,
      };
      const storeIds = ['store-1', 'store-2'];

      employeeRepository.findByIdWithStores.mockResolvedValue({ employee, storeIds });

      const result = await strategy.validate(payload);

      expect(result).toEqual({
        employeeId: employee.id,
        email: 'test@example.com',
        organizationId: 'org-1',
        storeIds: ['store-1', 'store-2'],
        isOwner: false,
      });
      expect(employeeRepository.findByIdWithStores).toHaveBeenCalledWith(payload.sub);
    });

    it('should throw UnauthorizedException if employee not found', async () => {
      const payload = { sub: 'employee-1', email: 'test@example.com' };
      employeeRepository.findByIdWithStores.mockResolvedValue(null);

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if employee is inactive', async () => {
      const payload = { sub: 'employee-1', email: 'test@example.com' };
      const employee = {
        id: 'employee-1',
        email: { value: 'test@example.com' },
        organizationId: 'org-1',
        isActive: false,
        isOwner: false,
      };
      const storeIds: string[] = [];

      employeeRepository.findByIdWithStores.mockResolvedValue({ employee, storeIds });

      await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
    });
  });
});
