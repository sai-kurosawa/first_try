import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import { SessionRepository, SESSION_REPOSITORY } from '../../domain/session/session.repository';
import { PublicReservationResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class GetReservationByConfirmationCodeUseCase {
  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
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

    const sessionWithDetails = await this.sessionRepository.findByIdWithDetails(
      reservation.sessionId,
    );
    if (!sessionWithDetails) {
      throw new NotFoundException('Session not found');
    }

    return new PublicReservationResponseDto({
      id: reservation.id,
      sessionId: reservation.sessionId,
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
      courseName: sessionWithDetails.courseName,
      storeId: reservation.storeId,
      storeName: sessionWithDetails.storeName,
      organizationId: reservation.organizationId,
      participantCount: reservation.participantCount,
      status: reservation.status,
      confirmationCode: reservation.confirmationCode,
      selectedOptions: reservation.selectedOptions,
      sessionStartAt: sessionWithDetails.session.startAt,
      sessionEndAt: sessionWithDetails.session.endAt,
      createdAt: reservation.createdAt,
      updatedAt: reservation.updatedAt,
    });
  }
}
