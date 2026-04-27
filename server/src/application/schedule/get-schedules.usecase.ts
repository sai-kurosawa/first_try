import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  ScheduleRepository,
  SCHEDULE_REPOSITORY,
  ScheduleFilter,
} from '../../domain/schedule/schedule.repository';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { ScheduleResponseDto } from './dto/schedule.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetSchedulesUseCase {
  constructor(
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    user: UserContext,
    params?: {
      skip?: number;
      take?: number;
      filter?: ScheduleFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: ScheduleResponseDto[]; total: number }> {
    // ユーザーがアクセス可能な店舗IDを取得
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const filterStoreId = params?.filter?.storeId;
    if (
      filterStoreId &&
      (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(filterStoreId))
    ) {
      throw new ForbiddenException('Store not accessible');
    }

    const [schedules, total] = await this.scheduleRepository.findAllByOrganizationId(
      user.organizationId,
      params,
    );
    const courseCache = new Map<string, string>();

    const items: ScheduleResponseDto[] = [];

    for (const schedule of schedules) {
      let courseName: string | undefined = courseCache.get(schedule.courseId);
      if (courseName === undefined) {
        const course = await this.courseRepository.findById(schedule.courseId);
        courseName = course?.name ?? '';
        courseCache.set(schedule.courseId, courseName);
      }

      items.push(
        new ScheduleResponseDto({
          id: schedule.id,
          courseId: schedule.courseId,
          storeId: schedule.storeId,
          courseName,
          organizationId: schedule.organizationId,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          recurrencePattern: schedule.recurrencePattern,
          recurrenceStartAt: schedule.recurrenceStartAt,
          recurrenceEndAt: schedule.recurrenceEndAt,
          recurrenceCount: schedule.recurrenceCount,
          exceptionDates: schedule.exceptionDates,
          createdAt: schedule.createdAt,
          updatedAt: schedule.updatedAt,
        }),
      );
    }

    return { items, total };
  }
}
