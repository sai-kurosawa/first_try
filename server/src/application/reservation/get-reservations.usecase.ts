import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
  ReservationFilter,
} from '../../domain/reservation/reservation.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { ReservationResponseDto } from './dto/reservation.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetReservationsUseCase {
  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    user: UserContext,
    params?: {
      skip?: number;
      take?: number;
      filter?: ReservationFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: ReservationResponseDto[]; total: number }> {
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

    const [reservations, total] = await this.reservationRepository.findAllByOrganizationId(
      user.organizationId,
      params,
    );

    // コースID、予約枠ID、顧客IDの一意なリストを取得
    const courseIds = [...new Set(reservations.map((r) => r.courseId))];
    const sessionIds = [...new Set(reservations.map((r) => r.sessionId))];
    const customerIds = [...new Set(reservations.map((r) => r.customerId))];

    // コース情報を一括取得
    const courses = await Promise.all(courseIds.map((id) => this.courseRepository.findById(id)));
    const courseMap = new Map(courses.filter((c) => c !== null).map((c) => [c!.id, c!]));

    // 予約枠情報を一括取得
    const sessions = await Promise.all(sessionIds.map((id) => this.sessionRepository.findById(id)));
    const sessionMap = new Map(sessions.filter((s) => s !== null).map((s) => [s!.id, s!]));

    // 顧客情報を一括取得
    const customers = await Promise.all(
      customerIds.map((id) => this.customerRepository.findById(id)),
    );
    const customerMap = new Map(customers.filter((c) => c !== null).map((c) => [c!.id, c!]));

    return {
      items: reservations.map((reservation) => {
        const course = courseMap.get(reservation.courseId);
        const session = sessionMap.get(reservation.sessionId);
        const customer = customerMap.get(reservation.customerId);
        return new ReservationResponseDto({
          id: reservation.id,
          sessionId: reservation.sessionId,
          customerId: reservation.customerId,
          name: reservation.name,
          email: reservation.email,
          phone: reservation.phone,
          nameKana: reservation.nameKana,
          gender: reservation.gender,
          birthDate: reservation.birthDate,
          age: reservation.age,
          notes: reservation.notes,
          referralSource: reservation.referralSource,
          referralSourceOther: reservation.referralSourceOther,
          purpose: reservation.purpose,
          purposeOther: reservation.purposeOther,
          isOptIn: reservation.isOptIn,
          scheduleId: reservation.scheduleId,
          courseId: reservation.courseId,
          courseName: course?.name,
          storeId: reservation.storeId,
          organizationId: reservation.organizationId,
          participantCount: reservation.participantCount,
          status: reservation.status,
          confirmationCode: reservation.confirmationCode,
          selectedOptions: reservation.selectedOptions,
          utmSource: reservation.utmSource,
          utmMedium: reservation.utmMedium,
          utmCampaign: reservation.utmCampaign,
          utmContent: reservation.utmContent,
          utmTerm: reservation.utmTerm,
          fingerprintId: reservation.fingerprintId,
          visitSessionId: reservation.visitSessionId,
          // Backward compatibility for client
          customerName: reservation.name,
          customerEmail: reservation.email,
          customerPhone: reservation.phone,
          customerStatus: customer?.status,
          sessionStartAt: session?.startAt,
          sessionEndAt: session?.endAt,
          createdAt: reservation.createdAt,
          updatedAt: reservation.updatedAt,
        });
      }),
      total,
    };
  }
}
