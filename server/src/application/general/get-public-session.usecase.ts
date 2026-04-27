import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { PublicSessionResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class GetPublicSessionUseCase {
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
    sessionId: string,
    organizationCode: string,
    storeCode: string,
  ): Promise<PublicSessionResponseDto> {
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

    // 予約枠情報を取得
    const sessionWithDetails = await this.sessionRepository.findByIdWithDetails(sessionId);
    if (!sessionWithDetails) {
      throw new NotFoundException('Session not found');
    }

    const { session, courseId, storeId: sessionStoreId } = sessionWithDetails;

    // 予約枠が指定された店舗に属しているか確認
    if (sessionStoreId !== storeId) {
      throw new NotFoundException('Session not found');
    }

    // 予約枠が指定された組織に属しているか確認
    if (session.organizationId !== organizationId) {
      throw new NotFoundException('Session not found');
    }

    // 非アクティブな予約枠を除外
    if (!session.isActive) {
      throw new NotFoundException('Session not found');
    }

    // コース情報を取得
    const course = await this.courseRepository.findById(courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // コースの公開状態チェック
    const now = new Date();
    if (!course.isActive) {
      throw new NotFoundException('Course not found');
    }

    if (course.validStartAt && course.validStartAt > now) {
      throw new NotFoundException('Course not found');
    }

    if (course.validEndAt && course.validEndAt < now) {
      throw new NotFoundException('Course not found');
    }

    // 予約数を取得
    const currentParticipantCount =
      (await this.reservationRepository.countBySessionIds([sessionId])).get(sessionId) || 0;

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
      storeId: sessionStoreId,
      courseName: sessionWithDetails.courseName,
      storeName: sessionWithDetails.storeName,
      startAt: session.startAt,
      endAt: session.endAt,
      capacity: course.capacity,
      currentParticipantCount: currentParticipantCount,
      isReservable: isReservable,
    };
  }
}
