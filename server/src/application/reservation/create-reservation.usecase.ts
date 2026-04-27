import { Inject, Injectable } from '@nestjs/common';
import { ReservationDomainService } from '../../domain/reservation/reservation-domain.service';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { CreateReservationDto, ReservationResponseDto } from './dto/reservation.dto';

@Injectable()
export class CreateReservationUseCase {
  constructor(
    private readonly reservationDomainService: ReservationDomainService,
    @Inject(RESERVATION_MEMO_REPOSITORY)
    private readonly reservationMemoRepository: ReservationMemoRepository,
  ) {}

  async execute(
    dto: CreateReservationDto,
    organizationId: string,
    employeeId: string,
  ): Promise<ReservationResponseDto> {
    const { reservation } = await this.reservationDomainService.createReservationWithCustomer({
      organizationId,
      sessionId: dto.sessionId,
      customerName: dto.name,
      customerEmail: dto.email,
      customerPhone: dto.phone,
      customerNameKana: dto.nameKana,
      customerGender: dto.gender,
      customerBirthDate: dto.birthDate,
      customerAge: dto.age,
      referralSource: dto.referralSource,
      referralSourceOther: dto.referralSourceOther,
      purpose: dto.purpose,
      purposeOther: dto.purposeOther,
      notes: dto.notes,
      isOptIn: dto.isOptIn,
      participantCount: dto.participantCount,
      selectedOptions: dto.selectedOptions,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      utmContent: dto.utmContent,
      utmTerm: dto.utmTerm,
      fingerprintId: dto.fingerprintId,
      visitSessionId: dto.visitSessionId,
    });

    // 新規作成の履歴をmemoに記録
    const memo = ReservationMemo.create({
      reservationId: reservation.id,
      createdBy: employeeId,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      content: `予約を新規作成しました。予約確認コード: ${reservation.confirmationCode}`,
    });
    await this.reservationMemoRepository.create(memo);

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
      createdAt: reservation.createdAt,
      updatedAt: reservation.updatedAt,
    });
  }
}
