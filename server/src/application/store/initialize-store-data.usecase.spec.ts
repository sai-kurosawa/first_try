import { Test, TestingModule } from '@nestjs/testing';
import { InitializeStoreDataUseCase } from './initialize-store-data.usecase';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import {
  MAIL_TEMPLATE_REPOSITORY,
  MailTemplateRepository,
} from '../../domain/mail-template/mail-template.repository';
import { DEFAULT_JAPANESE_HOLIDAYS, DEFAULT_MAIL_TEMPLATES } from './store-default-data';

describe('InitializeStoreDataUseCase', () => {
  let useCase: InitializeStoreDataUseCase;
  let holidayRepository: jest.Mocked<HolidayRepository>;
  let mailTemplateRepository: jest.Mocked<MailTemplateRepository>;

  const storeId = 'store-123';
  const organizationId = 'org-123';

  beforeEach(async () => {
    const mockHolidayRepository: Partial<jest.Mocked<HolidayRepository>> = {
      createMany: jest.fn(),
    };

    const mockMailTemplateRepository: Partial<jest.Mocked<MailTemplateRepository>> = {
      createMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InitializeStoreDataUseCase,
        {
          provide: HOLIDAY_REPOSITORY,
          useValue: mockHolidayRepository,
        },
        {
          provide: MAIL_TEMPLATE_REPOSITORY,
          useValue: mockMailTemplateRepository,
        },
      ],
    }).compile();

    useCase = module.get<InitializeStoreDataUseCase>(InitializeStoreDataUseCase);
    holidayRepository = module.get(HOLIDAY_REPOSITORY);
    mailTemplateRepository = module.get(MAIL_TEMPLATE_REPOSITORY);
  });

  it('should create default holidays and mail templates', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    expect(holidayRepository.createMany).toHaveBeenCalledTimes(1);
    expect(mailTemplateRepository.createMany).toHaveBeenCalledTimes(1);
  });

  it('should create the correct number of holidays', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    const holidays = holidayRepository.createMany.mock.calls[0][0];
    expect(holidays).toHaveLength(DEFAULT_JAPANESE_HOLIDAYS.length);
  });

  it('should create holidays with correct storeId and organizationId', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    const holidays = holidayRepository.createMany.mock.calls[0][0];
    for (const holiday of holidays) {
      expect(holiday.storeId).toBe(storeId);
      expect(holiday.organizationId).toBe(organizationId);
    }
  });

  it('should create 4 default mail templates', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    const templates = mailTemplateRepository.createMany.mock.calls[0][0];
    expect(templates).toHaveLength(4);
  });

  it('should create mail templates with correct names', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    const templates = mailTemplateRepository.createMany.mock.calls[0][0];
    const names = templates.map((t) => t.name);
    expect(names).toEqual(DEFAULT_MAIL_TEMPLATES.map((t) => t.name));
  });

  it('should create mail templates with correct storeId and organizationId', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockResolvedValue();

    await useCase.execute(storeId, organizationId);

    const templates = mailTemplateRepository.createMany.mock.calls[0][0];
    for (const template of templates) {
      expect(template.storeId).toBe(storeId);
      expect(template.organizationId).toBe(organizationId);
    }
  });

  it('should not throw when holiday creation fails', async () => {
    holidayRepository.createMany.mockRejectedValue(new Error('DB error'));
    mailTemplateRepository.createMany.mockResolvedValue();

    await expect(useCase.execute(storeId, organizationId)).resolves.not.toThrow();
    expect(mailTemplateRepository.createMany).toHaveBeenCalledTimes(1);
  });

  it('should not throw when mail template creation fails', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockRejectedValue(new Error('DB error'));

    await expect(useCase.execute(storeId, organizationId)).resolves.not.toThrow();
    expect(holidayRepository.createMany).toHaveBeenCalledTimes(1);
  });

  it('should not throw when both creations fail', async () => {
    holidayRepository.createMany.mockRejectedValue(new Error('DB error'));
    mailTemplateRepository.createMany.mockRejectedValue(new Error('DB error'));

    await expect(useCase.execute(storeId, organizationId)).resolves.not.toThrow();
  });

  it('should handle non-Error holiday creation failure', async () => {
    holidayRepository.createMany.mockRejectedValue('string error');
    mailTemplateRepository.createMany.mockResolvedValue();

    await expect(useCase.execute(storeId, organizationId)).resolves.not.toThrow();
  });

  it('should handle non-Error mail template creation failure', async () => {
    holidayRepository.createMany.mockResolvedValue();
    mailTemplateRepository.createMany.mockRejectedValue('string error');

    await expect(useCase.execute(storeId, organizationId)).resolves.not.toThrow();
  });
});
