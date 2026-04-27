import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ScheduleRepository, SCHEDULE_REPOSITORY } from '../../domain/schedule/schedule.repository';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { ScheduleResponseDto } from './dto/schedule.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetScheduleUseCase {
  constructor(
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<ScheduleResponseDto> {
    const schedule = await this.scheduleRepository.findById(id);

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    if (schedule.organizationId !== user.organizationId) {
      throw new ForbiddenException('You do not have access to this schedule');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外のメニュースケジュールにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(schedule.storeId)) {
      throw new NotFoundException('Schedule not found');
    }

    const course = await this.courseRepository.findById(schedule.courseId);
    const courseName = course?.name ?? '';

    return new ScheduleResponseDto({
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
    });
  }
}
