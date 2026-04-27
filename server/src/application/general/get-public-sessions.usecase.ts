import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { GetSessionsQueryDto, PublicSessionResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class GetPublicSessionsUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    organizationCode: string,
    storeCode: string,
    query: GetSessionsQueryDto,
  ): Promise<PublicSessionResponseDto[]> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const storeId = store.id;

    // 日付範囲の設定
    const now = new Date();
    const startTimeAfter = query.startTimeFrom ? new Date(query.startTimeFrom) : now;

    // デフォルトで1ヶ月後までに制限（クライアントから指定がない場合）
    let startTimeBefore: Date | undefined;
    if (query.startTimeTo) {
      startTimeBefore = new Date(query.startTimeTo);
    } else {
      // デフォルトで1ヶ月後まで
      const oneMonthLater = new Date(now);
      oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
      startTimeBefore = oneMonthLater;
    }

    const sessions = await this.sessionRepository.findAllWithDetails(organizationId, {
      scheduleId: query.scheduleId,
      courseId: query.courseId,
      storeId: storeId, // storeIdでフィルタリング
      startTimeAfter: startTimeAfter, // 過去の予約枠は表示しない
      startTimeBefore: startTimeBefore, // 日付範囲の上限を設定
    });

    // コース情報を一括取得（N+1問題を回避）
    const courseIds = [...new Set(sessions.map((s) => s.courseId))];
    const courses = await Promise.all(
      courseIds.map((courseId) => this.courseRepository.findById(courseId)),
    );
    const courseMap = new Map(
      courses.filter((c): c is NonNullable<typeof c> => c !== null).map((c) => [c.id, c]),
    );

    // まず基本的なフィルタリング（非アクティブ、コース情報、公開期間のみ）
    const filteredSessions = sessions.filter(({ session, courseId }) => {
      // 非アクティブな予約枠を除外
      if (!session.isActive) {
        return false;
      }

      // コース情報のチェック
      const course = courseMap.get(courseId);
      if (!course) {
        return false;
      }

      // コースの公開状態チェック
      if (!course.isActive) {
        return false;
      }

      if (course.validStartAt && course.validStartAt > now) {
        return false;
      }

      if (course.validEndAt && course.validEndAt < now) {
        return false;
      }

      return true;
    });

    // 予約数を一括取得（N+1問題を解決）
    const sessionIds = filteredSessions.map(({ session }) => session.id);
    const participantCountMap = await this.reservationRepository.countBySessionIds(sessionIds);

    // 参加人数と予約可能フラグを含めてレスポンスを作成
    return filteredSessions.map(({ session, courseName, storeName, courseId, storeId }) => {
      const course = courseMap.get(courseId)!;
      const currentParticipantCount = participantCountMap.get(session.id) || 0;

      // 予約可能フラグの判定
      let isReservable = true;

      // 定員チェック: 定員 <= 現在予約数の場合は予約不可
      if (course.capacity <= currentParticipantCount) {
        isReservable = false;
      }

      // acceptStartDays: 予約枠開始日の何日前から予約を受け付けるか
      if (course.acceptStartDays !== undefined && course.acceptStartDays !== null) {
        const acceptStartDate = new Date(session.startAt);
        acceptStartDate.setDate(acceptStartDate.getDate() - course.acceptStartDays);
        acceptStartDate.setHours(0, 0, 0, 0); // 日付の開始時刻に設定

        if (now < acceptStartDate) {
          isReservable = false; // まだ予約受付開始前
        }
      }

      // acceptHours: 予約枠開始時刻の何時間前まで予約を受け付けるか
      if (course.acceptHours !== undefined && course.acceptHours !== null) {
        const acceptDeadline = new Date(session.startAt);
        acceptDeadline.setHours(acceptDeadline.getHours() - course.acceptHours);

        if (now > acceptDeadline) {
          isReservable = false; // 予約締切を過ぎている
        }
      }

      return {
        id: session.id,
        scheduleId: session.scheduleId,
        courseId: courseId,
        storeId: storeId,
        courseName: courseName,
        storeName: storeName,
        startAt: session.startAt,
        endAt: session.endAt,
        capacity: course.capacity,
        currentParticipantCount: currentParticipantCount,
        isReservable: isReservable,
      };
    });
  }
}
