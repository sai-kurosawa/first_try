import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  RESERVATION_EMAIL_HISTORY_REPOSITORY,
  ReservationEmailHistoryRepository,
} from '../../domain/reservation-email-history/reservation-email-history.repository';
import {
  RESERVATION_MEMO_REPOSITORY,
  ReservationMemoRepository,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { ReservationResponseDto } from './dto/reservation.dto';
import { ReservationEmailHistoryResponseDto } from './dto/reservation-email-history.dto';
import { ReservationMemoResponseDto } from '../reservation-memo/dto/reservation-memo.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetReservationUseCase {
  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(RESERVATION_EMAIL_HISTORY_REPOSITORY)
    private readonly emailHistoryRepository: ReservationEmailHistoryRepository,
    @Inject(RESERVATION_MEMO_REPOSITORY)
    private readonly memoRepository: ReservationMemoRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(id: string, user: UserContext): Promise<ReservationResponseDto> {
    const reservation = await this.reservationRepository.findById(id);

    if (!reservation || reservation.organizationId !== user.organizationId) {
      throw new NotFoundException('Reservation not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外の予約にはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(reservation.storeId)) {
      throw new NotFoundException('Reservation not found');
    }

    const emailHistories = await this.emailHistoryRepository.findByReservationId(id);
    const memos = await this.memoRepository.findByReservationId(id);

    // 関連情報を取得
    const [course, session, store, customer] = await Promise.all([
      this.courseRepository.findById(reservation.courseId),
      this.sessionRepository.findById(reservation.sessionId),
      this.storeRepository.findById(reservation.storeId),
      this.customerRepository.findById(reservation.customerId),
    ]);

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
      storeName: store?.name,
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
      mailHistories: emailHistories.map(
        (history) =>
          new ReservationEmailHistoryResponseDto({
            id: history.id,
            reservationId: history.reservationId,
            mailTemplateId: history.mailTemplateId,
            direction: history.direction,
            sentAt: history.sentAt,
            title: history.title,
            content: history.content,
            fromEmail: history.fromEmail,
            toEmail: history.toEmail,
            messageId: history.messageId,
            inReplyTo: history.inReplyTo,
            references: history.references,
            createdAt: history.createdAt,
            updatedAt: history.updatedAt,
          }),
      ),
      memos: memos.map(
        (memo) =>
          new ReservationMemoResponseDto({
            id: memo.id,
            reservationId: memo.reservationId,
            content: memo.content,
            createdBy: memo.createdBy,
            createdAt: memo.createdAt,
            updatedAt: memo.updatedAt,
          }),
      ),
    });
  }
}
