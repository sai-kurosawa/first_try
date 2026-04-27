import {
  Inject,
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { UpdateHolidayDto } from './dto/holiday.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateHolidayUseCase {
  constructor(
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, dto: UpdateHolidayDto, user: UserContext): Promise<Holiday> {
    const holiday = await this.holidayRepository.findById(id);

    if (!holiday) {
      throw new NotFoundException(`Holiday with id ${id} not found`);
    }

    if (holiday.organizationId !== user.organizationId) {
      throw new ForbiddenException('You do not have access to this holiday');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外の祝日にはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(holiday.storeId)) {
      throw new NotFoundException('Holiday not found');
    }

    const updateData: {
      name?: string;
      date?: Date;
    } = {};

    if (dto.name !== undefined) {
      updateData.name = dto.name;
    }

    if (dto.date !== undefined) {
      // 日付をDateオブジェクトに変換（categoryと同じ方式）
      const holidayDate = new Date(dto.date);

      // Check if another holiday with the same date exists (if date is being updated)
      // 日付のみで比較するため、時刻部分を0にする
      const holidayDateForComparison = new Date(holidayDate);
      holidayDateForComparison.setHours(0, 0, 0, 0);
      const existing = await this.holidayRepository.findByDateAndOrganizationIdAndStoreId(
        holidayDateForComparison,
        user.organizationId,
        holiday.storeId,
      );

      if (existing && existing.id !== id) {
        throw new ConflictException('Holiday with this date already exists');
      }

      updateData.date = holidayDate;
    }

    const updatedHoliday = holiday.update(updateData);

    await this.holidayRepository.update(updatedHoliday);

    return updatedHoliday;
  }
}
