import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { ReservationStatus } from '../../domain/reservation/reservation.entity';
import { PublicReservationResponseDto } from './dto/general.dto';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { CourseRepository, COURSE_REPOSITORY } from '../../domain/course/course.repository';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import { Logger } from '@nestjs/common';

@Injectable()
export class CancelReservationUseCase {
  private readonly logger = new Logger(CancelReservationUseCase.name);

  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    private readonly reservationDomainService: ReservationDomainService,
  ) {}

  async execute(
    reservationId: string,
    confirmationCode: string,
    organizationCode: string,
    storeCode: string,
  ): Promise<PublicReservationResponseDto> {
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
    const reservation = await this.reservationRepository.findById(reservationId);

    if (!reservation || reservation.organizationId !== organizationId) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.storeId !== storeId) {
      throw new NotFoundException('Reservation not found');
    }

    if (reservation.confirmationCode !== confirmationCode) {
      throw new UnauthorizedException('Invalid confirmation code');
    }

    if (reservation.status === ReservationStatus.CANCELLED) {
      throw new BadRequestException('Reservation is already cancelled');
    }

    // 予約枠情報を取得
    const sessionWithDetails = await this.sessionRepository.findByIdWithDetails(
      reservation.sessionId,
    );
    if (!sessionWithDetails) {
      throw new NotFoundException('Session not found');
    }

    // コース情報を取得してキャンセル可能かチェック
    const course = await this.courseRepository.findById(reservation.courseId);
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // キャンセル可能かチェック
    if (!course.isCancellable) {
      throw new BadRequestException('This course does not allow cancellations');
    }

    // キャンセル期間をチェック
    if (course.cancelHours !== undefined && course.cancelHours !== null) {
      const now = new Date();
      const cancellationDeadline = new Date(sessionWithDetails.session.startAt);
      cancellationDeadline.setHours(cancellationDeadline.getHours() - course.cancelHours);

      if (now > cancellationDeadline) {
        throw new BadRequestException(
          `Cancellation deadline has passed. Cancellation must be made at least ${course.cancelHours} hours before the session starts.`,
        );
      }
    }

    const cancelledReservation = reservation.cancel();
    await this.reservationRepository.update(cancelledReservation);

    // キャンセルメールを送信（エラーが発生してもキャンセル処理は継続）
    try {
      const store = await this.storeRepository.findById(storeId);
      if (store) {
        await this.reservationDomainService.sendCancelEmail(
          cancelledReservation,
          course,
          store,
          sessionWithDetails.session,
        );
      }
    } catch (error) {
      this.logger.error(
        `Failed to send cancel email for reservation ${cancelledReservation.id}`,
        error instanceof Error ? error.stack : String(error),
      );
      // メール送信失敗はログに記録するが、キャンセル処理は継続
    }

    return new PublicReservationResponseDto({
      id: cancelledReservation.id,
      sessionId: cancelledReservation.sessionId,
      name: cancelledReservation.name,
      email: cancelledReservation.email,
      phone: cancelledReservation.phone,
      nameKana: cancelledReservation.nameKana,
      gender: cancelledReservation.gender,
      birthDate: cancelledReservation.birthDate,
      age: cancelledReservation.age,
      notes: cancelledReservation.notes,
      referralSource: cancelledReservation.referralSource,
      referralSourceOther: cancelledReservation.referralSourceOther,
      purpose: cancelledReservation.purpose,
      purposeOther: cancelledReservation.purposeOther,
      isOptIn: cancelledReservation.isOptIn,
      scheduleId: cancelledReservation.scheduleId,
      courseId: cancelledReservation.courseId,
      courseName: sessionWithDetails.courseName,
      storeId: cancelledReservation.storeId,
      storeName: sessionWithDetails.storeName,
      organizationId: cancelledReservation.organizationId,
      participantCount: cancelledReservation.participantCount,
      status: cancelledReservation.status,
      confirmationCode: cancelledReservation.confirmationCode,
      selectedOptions: cancelledReservation.selectedOptions,
      sessionStartAt: sessionWithDetails.session.startAt,
      sessionEndAt: sessionWithDetails.session.endAt,
      createdAt: cancelledReservation.createdAt,
      updatedAt: cancelledReservation.updatedAt,
    });
  }
}
