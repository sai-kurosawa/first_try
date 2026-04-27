import { Inject, Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { CreateHolidayDto } from './dto/holiday.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateHolidayUseCase {
  constructor(
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(dto: CreateHolidayDto, user: UserContext): Promise<Holiday> {
    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdが指定されていない、またはstoreIdsに含まれていない場合はエラー
    if (!dto.storeId || storeIds.length === 0 || !storeIds.includes(dto.storeId)) {
      throw new ForbiddenException('You do not have access to this store');
    }

    // 日付をDateオブジェクトに変換（categoryと同じ方式）
    const holidayDate = new Date(dto.date);

    // Check if holiday with same date already exists in this organization and store
    // 日付のみで比較するため、時刻部分を0にする
    const holidayDateForComparison = new Date(holidayDate);
    holidayDateForComparison.setHours(0, 0, 0, 0);
    const existing = await this.holidayRepository.findByDateAndOrganizationIdAndStoreId(
      holidayDateForComparison,
      user.organizationId,
      dto.storeId,
    );

    if (existing) {
      throw new ConflictException('Holiday with this date already exists');
    }

    const holiday = Holiday.create({
      name: dto.name,
      date: holidayDate,
      organizationId: user.organizationId,
      storeId: dto.storeId,
    });

    await this.holidayRepository.create(holiday);

    return holiday;
  }
}
