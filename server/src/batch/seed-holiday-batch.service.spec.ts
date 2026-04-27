import { Test, TestingModule } from '@nestjs/testing';
import { SeedHolidayBatchService } from './seed-holiday-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { DEFAULT_JAPANESE_HOLIDAYS } from '../application/store/store-default-data';

describe('SeedHolidayBatchService', () => {
  let service: SeedHolidayBatchService;
  let prisma: jest.Mocked<PrismaService>;

  const mockOrganization = { id: 'org-1', name: 'Test Org', code: 'test-org' };
  const mockStore = { id: 'store-1', name: 'Test Store', code: 'test-store' };

  beforeEach(async () => {
    const mockPrisma = {
      organization: { findMany: jest.fn() },
      store: { findMany: jest.fn() },
      holiday: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [SeedHolidayBatchService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<SeedHolidayBatchService>(SeedHolidayBatchService);
    prisma = module.get(PrismaService);
  });

  it('should return early when no organizations exist', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([]);

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalCreated).toBe(0);
    expect(result.totalSkipped).toBe(0);
  });

  it('should skip organizations with no stores', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([]);

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalCreated).toBe(0);
    expect(result.totalSkipped).toBe(0);
  });

  it('should skip existing holidays', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.holiday.findFirst as jest.Mock).mockResolvedValue({ id: 'existing-holiday' });

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalSkipped).toBe(DEFAULT_JAPANESE_HOLIDAYS.length);
    expect(result.totalCreated).toBe(0);
    expect(prisma.holiday.create as jest.Mock).not.toHaveBeenCalled();
  });

  it('should create new holidays when none exist', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.holiday.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.holiday.create as jest.Mock).mockResolvedValue({});

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalCreated).toBe(DEFAULT_JAPANESE_HOLIDAYS.length);
    expect(result.totalSkipped).toBe(0);
  });

  it('should update holidays with old UTC date format', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.holiday.findFirst as jest.Mock)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'old-holiday' });
    (prisma.holiday.update as jest.Mock).mockResolvedValue({});

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalCreated).toBeGreaterThanOrEqual(1);
    expect(prisma.holiday.update as jest.Mock).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'old-holiday' } }),
    );
  });

  it('should handle errors gracefully', async () => {
    (prisma.organization.findMany as jest.Mock).mockRejectedValue(new Error('DB error'));

    const result = await service.execute();

    expect(result.success).toBe(false);
  });
});
