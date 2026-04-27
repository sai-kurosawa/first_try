import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  ReservationRepository,
  RESERVATION_REPOSITORY,
} from '../../domain/reservation/reservation.repository';
import {
  MAIL_TEMPLATE_REPOSITORY,
  MailTemplateRepository,
} from '../../domain/mail-template/mail-template.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import {
  ORGANIZATION_REPOSITORY,
  OrganizationRepository,
} from '../../domain/organization/organization.repository';
import { MailTemplatePreviewResponseDto } from './dto/mail-template-preview.dto';
import { buildReservationEmailVariables } from '../../domain/reservation/reservation-email-variables.util';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetMailTemplatePreviewUseCase {
  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    reservationId: string,
    mailTemplateId: string,
    user: UserContext,
  ): Promise<MailTemplatePreviewResponseDto> {
    // 予約を取得
    const reservation = await this.reservationRepository.findById(reservationId);

    if (!reservation || reservation.organizationId !== user.organizationId) {
      throw new NotFoundException('Reservation not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    if (storeIds.length === 0 || !storeIds.includes(reservation.storeId)) {
      throw new NotFoundException('Reservation not found');
    }

    // メールテンプレートを取得
    const template = await this.mailTemplateRepository.findById(mailTemplateId);

    if (!template || template.storeId !== reservation.storeId) {
      throw new NotFoundException('Mail template not found');
    }

    // 関連情報を取得
    const [course, session, store, organization] = await Promise.all([
      this.courseRepository.findById(reservation.courseId),
      this.sessionRepository.findById(reservation.sessionId),
      this.storeRepository.findById(reservation.storeId),
      this.organizationRepository.findById(reservation.organizationId),
    ]);

    if (!course || !session || !store) {
      throw new NotFoundException('Related data not found');
    }

    // 変数を準備
    const variables = buildReservationEmailVariables({
      reservation,
      course,
      store,
      organization,
      session,
    });

    // テンプレートをレンダリング
    const { title, body } = template.render(variables);

    return new MailTemplatePreviewResponseDto({
      title,
      body,
    });
  }
}
