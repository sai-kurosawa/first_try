import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  ReservationMemoRepository,
  RESERVATION_MEMO_REPOSITORY,
} from '../../domain/reservation-memo/reservation-memo.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../../domain/customer/customer.repository';
import { Customer } from '../../domain/customer/customer.entity';
import { ReservationMemo } from '../../domain/reservation-memo/reservation-memo.entity';
import { UpdateReservationDto, ReservationResponseDto } from './dto/reservation.dto';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class UpdateReservationUseCase {
  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(RESERVATION_MEMO_REPOSITORY)
    private readonly reservationMemoRepository: ReservationMemoRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    id: string,
    dto: UpdateReservationDto,
    user: UserContext,
  ): Promise<ReservationResponseDto> {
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

    const updatedReservation = reservation.update({
      participantCount: dto.participantCount,
      status: dto.status,
      selectedOptions: dto.selectedOptions,
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      notes: dto.notes,
      isOptIn: dto.isOptIn,
      nameKana: dto.nameKana,
      gender: dto.gender,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      age: dto.age,
      referralSource: dto.referralSource,
      referralSourceOther: dto.referralSourceOther,
      purpose: dto.purpose,
      purposeOther: dto.purposeOther,
    });

    await this.reservationRepository.update(updatedReservation);

    // name, email, phone, nameKana, gender, birthDateが変更された場合、紐づくcustomerも更新
    const shouldUpdateCustomer =
      (dto.name !== undefined && dto.name !== reservation.name) ||
      (dto.email !== undefined && dto.email !== reservation.email) ||
      (dto.phone !== undefined && dto.phone !== reservation.phone) ||
      (dto.nameKana !== undefined && dto.nameKana !== reservation.nameKana) ||
      (dto.gender !== undefined && dto.gender !== reservation.gender) ||
      (dto.birthDate !== undefined &&
        dto.birthDate !==
          (reservation.birthDate ? reservation.birthDate.toISOString() : undefined)) ||
      (dto.age !== undefined && dto.age !== reservation.age);

    if (shouldUpdateCustomer) {
      const customer = await this.customerRepository.findById(reservation.customerId);
      if (customer) {
        const updatedCustomer = Customer.reconstitute({
          id: customer.id,
          name: dto.name !== undefined ? dto.name : customer.name,
          email: dto.email !== undefined ? dto.email : customer.email,
          phone: dto.phone !== undefined ? dto.phone : customer.phone,
          nameKana: dto.nameKana !== undefined ? dto.nameKana : customer.nameKana,
          gender: dto.gender !== undefined ? dto.gender : customer.gender,
          birthDate: dto.birthDate !== undefined ? new Date(dto.birthDate) : customer.birthDate,
          age: dto.age !== undefined ? dto.age : customer.age,
          status: customer.status,
          organizationId: customer.organizationId,
          storeId: customer.storeId,
          createdAt: customer.createdAt,
          updatedAt: new Date(),
        });
        await this.customerRepository.save(updatedCustomer);
      }
    }

    // 更新の履歴をmemoに記録（変更があった場合のみ）
    const changes: string[] = [];
    if (
      dto.participantCount !== undefined &&
      dto.participantCount !== reservation.participantCount
    ) {
      changes.push(`参加人数: ${reservation.participantCount} → ${dto.participantCount}`);
    }
    if (dto.status !== undefined && dto.status !== reservation.status) {
      changes.push(`ステータス: ${reservation.status} → ${dto.status}`);
    }
    if (
      dto.selectedOptions !== undefined &&
      JSON.stringify(dto.selectedOptions) !== JSON.stringify(reservation.selectedOptions)
    ) {
      changes.push('選択オプションを更新');
    }
    if (dto.name !== undefined && dto.name !== reservation.name) {
      changes.push(`氏名: ${reservation.name} → ${dto.name}`);
    }
    if (dto.email !== undefined && dto.email !== reservation.email) {
      changes.push(`メール: ${reservation.email} → ${dto.email}`);
    }
    if (dto.phone !== undefined && dto.phone !== reservation.phone) {
      changes.push(`電話番号: ${reservation.phone} → ${dto.phone}`);
    }
    if (dto.notes !== undefined && dto.notes !== reservation.notes) {
      changes.push('備考を更新');
    }
    if (dto.isOptIn !== undefined && dto.isOptIn !== reservation.isOptIn) {
      changes.push(`オプトイン: ${reservation.isOptIn} → ${dto.isOptIn}`);
    }

    if (changes.length > 0) {
      const memo = ReservationMemo.create({
        reservationId: reservation.id,
        createdBy: user.employeeId,
        storeId: reservation.storeId,
        organizationId: reservation.organizationId,
        content: `予約を更新しました。\n${changes.join('\n')}`,
      });
      await this.reservationMemoRepository.create(memo);
    }

    return new ReservationResponseDto({
      id: updatedReservation.id,
      sessionId: updatedReservation.sessionId,
      customerId: updatedReservation.customerId,
      name: updatedReservation.name,
      email: updatedReservation.email,
      phone: updatedReservation.phone,
      nameKana: updatedReservation.nameKana,
      gender: updatedReservation.gender,
      birthDate: updatedReservation.birthDate,
      age: updatedReservation.age,
      notes: updatedReservation.notes,
      referralSource: updatedReservation.referralSource,
      referralSourceOther: updatedReservation.referralSourceOther,
      purpose: updatedReservation.purpose,
      purposeOther: updatedReservation.purposeOther,
      isOptIn: updatedReservation.isOptIn,
      scheduleId: updatedReservation.scheduleId,
      courseId: updatedReservation.courseId,
      storeId: updatedReservation.storeId,
      organizationId: updatedReservation.organizationId,
      participantCount: updatedReservation.participantCount,
      status: updatedReservation.status,
      confirmationCode: updatedReservation.confirmationCode,
      selectedOptions: updatedReservation.selectedOptions,
      createdAt: updatedReservation.createdAt,
      updatedAt: updatedReservation.updatedAt,
      // Backward compatibility
      customerName: updatedReservation.name,
      customerEmail: updatedReservation.email,
      customerPhone: updatedReservation.phone,
    });
  }
}
