import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ScheduleRepository, SCHEDULE_REPOSITORY } from '../../domain/schedule/schedule.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { CreateScheduleDto, ScheduleResponseDto } from './dto/schedule.dto';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { SessionFactory } from '../../domain/session/session.factory';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '../../domain/holiday/holiday.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class CreateScheduleUseCase {
  constructor(
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    private readonly sessionFactory: SessionFactory,
  ) {}

  async execute(dto: CreateScheduleDto, user: UserContext): Promise<ScheduleResponseDto> {
    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    const course = await this.courseRepository.findById(dto.courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }
    if (course.organizationId !== user.organizationId) {
      throw new NotFoundException('Course not found');
    }

    // ログインユーザーの所属店舗以外のコースにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(course.storeId)) {
      throw new NotFoundException('Course not found');
    }

    const schedule = Schedule.create({
      ...dto,
      organizationId: user.organizationId,
      storeId: course.storeId,
      recurrenceStartAt:
        dto.recurrenceStartAt && dto.recurrenceStartAt.toString().trim() !== ''
          ? new Date(dto.recurrenceStartAt)
          : undefined,
      recurrenceEndAt:
        dto.recurrenceEndAt && dto.recurrenceEndAt.toString().trim() !== ''
          ? new Date(dto.recurrenceEndAt)
          : undefined,
    });

    await this.scheduleRepository.create(schedule);

    // 祝日を取得
    const [holidays] = await this.holidayRepository.findAllByOrganizationId(user.organizationId, {
      filter: { storeId: course.storeId },
    });

    // Generate sessions
    const sessions = this.sessionFactory.createSessionsFromSchedule(schedule, holidays);
    for (const session of sessions) {
      await this.sessionRepository.create(session);
    }

    return new ScheduleResponseDto({
      id: schedule.id,
      courseId: schedule.courseId,
      storeId: schedule.storeId,
      courseName: course.name,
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
