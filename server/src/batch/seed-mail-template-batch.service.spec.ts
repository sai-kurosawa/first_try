import { Test, TestingModule } from '@nestjs/testing';
import { SeedMailTemplateBatchService } from './seed-mail-template-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { DEFAULT_MAIL_TEMPLATES } from '../application/store/store-default-data';

describe('SeedMailTemplateBatchService', () => {
  let service: SeedMailTemplateBatchService;
  let prisma: jest.Mocked<PrismaService>;

  const mockOrganization = { id: 'org-1', name: 'Test Org', code: 'test-org' };
  const mockStore = { id: 'store-1', name: 'Test Store', code: 'test-store' };

  beforeEach(async () => {
    const mockPrisma = {
      organization: { findMany: jest.fn() },
      store: { findMany: jest.fn() },
      mailTemplate: { findFirst: jest.fn(), create: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [SeedMailTemplateBatchService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<SeedMailTemplateBatchService>(SeedMailTemplateBatchService);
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

  it('should skip existing mail templates', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.mailTemplate.findFirst as jest.Mock).mockResolvedValue({ id: 'existing' });

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalSkipped).toBe(DEFAULT_MAIL_TEMPLATES.length);
    expect(result.totalCreated).toBe(0);
    expect(prisma.mailTemplate.create as jest.Mock).not.toHaveBeenCalled();
  });

  it('should create new mail templates when none exist', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.mailTemplate.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.mailTemplate.create as jest.Mock).mockResolvedValue({});

    const result = await service.execute();

    expect(result.success).toBe(true);
    expect(result.totalCreated).toBe(DEFAULT_MAIL_TEMPLATES.length);
    expect(result.totalSkipped).toBe(0);
    expect(prisma.mailTemplate.create as jest.Mock).toHaveBeenCalledTimes(
      DEFAULT_MAIL_TEMPLATES.length,
    );
  });

  it('should create templates with correct data', async () => {
    (prisma.organization.findMany as jest.Mock).mockResolvedValue([mockOrganization]);
    (prisma.store.findMany as jest.Mock).mockResolvedValue([mockStore]);
    (prisma.mailTemplate.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.mailTemplate.create as jest.Mock).mockResolvedValue({});

    await service.execute();

    expect(prisma.mailTemplate.create as jest.Mock).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: DEFAULT_MAIL_TEMPLATES[0].name,
        titleTemplate: DEFAULT_MAIL_TEMPLATES[0].titleTemplate,
        bodyTemplate: DEFAULT_MAIL_TEMPLATES[0].bodyTemplate,
        isActive: DEFAULT_MAIL_TEMPLATES[0].isActive,
        organizationId: mockOrganization.id,
        storeId: mockStore.id,
      }),
    });
  });

  it('should handle errors gracefully', async () => {
    (prisma.organization.findMany as jest.Mock).mockRejectedValue(new Error('DB error'));

    const result = await service.execute();

    expect(result.success).toBe(false);
  });
});
