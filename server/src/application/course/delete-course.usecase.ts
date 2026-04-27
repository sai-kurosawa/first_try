import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';

@Injectable()
export class DeleteCourseUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
  ) {}

  async execute(id: string, user: UserContext): Promise<void> {
    const course = await this.courseRepository.findById(id);

    if (!course || course.organizationId !== user.organizationId) {
      throw new NotFoundException('Course not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外のコースにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(course.storeId)) {
      throw new NotFoundException('Course not found');
    }

    // 予約の存在チェック
    const [, reservationCount] = await this.reservationRepository.findAllByOrganizationId(
      user.organizationId,
      {
        take: 1,
        filter: { courseId: id },
      },
    );

    if (reservationCount > 0) {
      throw new BadRequestException(
        'このメニューには予約が存在するため削除できません。先に予約を削除してください。',
      );
    }

    // 関連するセッションを削除
    const [sessions] = await this.sessionRepository.findAllByOrganizationId(user.organizationId, {
      filter: { courseId: id },
    });
    for (const session of sessions) {
      await this.sessionRepository.delete(session.id);
    }

    // 関連するスケジュールを削除
    const [schedules] = await this.scheduleRepository.findAllByOrganizationId(user.organizationId, {
      filter: { courseId: id },
    });
    for (const schedule of schedules) {
      await this.scheduleRepository.delete(schedule.id);
    }

    // コースを削除
    await this.courseRepository.delete(id);
  }
}
