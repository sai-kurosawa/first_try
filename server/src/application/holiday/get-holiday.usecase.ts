import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '@domain/holiday/holiday.repository';
import { Holiday } from '@domain/holiday/holiday.entity';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetHolidayUseCase {
  constructor(
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<Holiday> {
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

    return holiday;
  }
}
