import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ScheduleRepository, SCHEDULE_REPOSITORY } from '../../domain/schedule/schedule.repository';
import { UpdateScheduleDto, ScheduleResponseDto } from './dto/schedule.dto';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { SessionFactory } from '../../domain/session/session.factory';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import { HolidayRepository, HOLIDAY_REPOSITORY } from '../../domain/holiday/holiday.repository';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateScheduleUseCase {
  constructor(
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    private readonly sessionFactory: SessionFactory,
  ) {}

  async execute(
    id: string,
    dto: UpdateScheduleDto,
    user: UserContext,
  ): Promise<ScheduleResponseDto> {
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

    const updatedSchedule = schedule.update({
      ...dto,
      startTime:
        dto.startTime && dto.startTime.toString().trim() !== ''
          ? dto.startTime.toString().trim()
          : undefined,
      endTime:
        dto.endTime && dto.endTime.toString().trim() !== ''
          ? dto.endTime.toString().trim()
          : undefined,
      recurrenceStartAt:
        dto.recurrenceStartAt && dto.recurrenceStartAt.toString().trim() !== ''
          ? new Date(dto.recurrenceStartAt)
          : undefined,
      recurrenceEndAt:
        dto.recurrenceEndAt && dto.recurrenceEndAt.toString().trim() !== ''
          ? new Date(dto.recurrenceEndAt)
          : undefined,
    });

    await this.scheduleRepository.update(updatedSchedule);

    // Regenerate sessions logic: Delete future sessions without reservations and recreate them
    // Sessions with reservations are preserved to avoid foreign key constraint violations

    // 1. Find existing sessions
    const existingSessions = await this.sessionRepository.findByScheduleId(id, user.organizationId);

    // 2. Delete only future active sessions without reservations and recreate them
    // Inactive sessions (manually deactivated) and sessions with reservations are preserved
    const now = new Date();
    for (const session of existingSessions) {
      if (session.startAt >= now && session.isActive) {
        const reservations = await this.reservationRepository.findBySessionId(session.id);
        if (reservations.length === 0) {
          await this.sessionRepository.delete(session.id);
        }
      }
    }

    // 3. Re-create sessions
    const course = await this.courseRepository.findById(updatedSchedule.courseId);
    if (course) {
      // 祝日を取得
      const [holidays] = await this.holidayRepository.findAllByOrganizationId(user.organizationId, {
        filter: { storeId: updatedSchedule.storeId },
      });

      const newSessions = this.sessionFactory.createSessionsFromSchedule(updatedSchedule, holidays);

      // 削除後に残っている予約枠（過去の予約枠）を取得して重複チェック
      const remainingSessions = await this.sessionRepository.findByScheduleId(
        id,
        user.organizationId,
      );
      const existingStartTimes = new Set(remainingSessions.map((s) => s.startAt.getTime()));

      // 重複チェック：同じ開始日時の予約枠が既に存在する場合は作成しない
      const sessionsToCreate = newSessions.filter(
        (session) => !existingStartTimes.has(session.startAt.getTime()),
      );

      for (const session of sessionsToCreate) {
        await this.sessionRepository.create(session);
      }
    }

    return new ScheduleResponseDto({
      id: updatedSchedule.id,
      courseId: updatedSchedule.courseId,
      storeId: updatedSchedule.storeId,
      courseName: course?.name ?? '',
      organizationId: updatedSchedule.organizationId,
      startTime: updatedSchedule.startTime,
      endTime: updatedSchedule.endTime,
      recurrencePattern: updatedSchedule.recurrencePattern,
      recurrenceStartAt: updatedSchedule.recurrenceStartAt,
      recurrenceEndAt: updatedSchedule.recurrenceEndAt,
      recurrenceCount: updatedSchedule.recurrenceCount,
      exceptionDates: updatedSchedule.exceptionDates,
      createdAt: updatedSchedule.createdAt,
      updatedAt: updatedSchedule.updatedAt,
    });
  }
}
