import { Inject, Injectable, Logger } from '@nestjs/common';
import { ReservationRepository, RESERVATION_REPOSITORY } from './reservation.repository';
import { Reservation } from './reservation.entity';
import { SessionRepository, SESSION_REPOSITORY } from '../session/session.repository';
import {
  SessionNotFoundException,
  SessionNotBookableException,
  SessionCapacityExceededException,
} from './reservation.exception';
import { CourseRepository, COURSE_REPOSITORY } from '../course/course.repository';
import { CustomerRepository, CUSTOMER_REPOSITORY } from '../customer/customer.repository';
import { StoreRepository, STORE_REPOSITORY } from '../store/store.repository';
import {
  MailTemplateRepository,
  MAIL_TEMPLATE_REPOSITORY,
} from '../mail-template/mail-template.repository';
import {
  ReservationEmailHistoryRepository,
  RESERVATION_EMAIL_HISTORY_REPOSITORY,
} from '../reservation-email-history/reservation-email-history.repository';
import { MailService, MAIL_SERVICE } from '../mail/mail.service';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../organization/organization.repository';
import {
  ReservationEmailHistory,
  EmailDirection,
} from '../reservation-email-history/reservation-email-history.entity';
import { Customer } from '../customer/customer.entity';
import { Course } from '../course/course.entity';
import { Store } from '../store/store.entity';
import { Session } from '../session/session.entity';
import { buildReservationEmailVariables } from './reservation-email-variables.util';

@Injectable()
export class ReservationDomainService {
  private readonly logger = new Logger(ReservationDomainService.name);

  constructor(
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: CustomerRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(MAIL_TEMPLATE_REPOSITORY)
    private readonly mailTemplateRepository: MailTemplateRepository,
    @Inject(RESERVATION_EMAIL_HISTORY_REPOSITORY)
    private readonly emailHistoryRepository: ReservationEmailHistoryRepository,
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailService,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
  ) {}

  /**
   * 予約を作成し、必要に応じて確認メールを送信します。
   */
  async createReservation(props: {
    sessionId: string;
    customerId: string;
    name?: string;
    email?: string;
    phone?: string;
    notes?: string;
    isOptIn?: boolean;
    scheduleId: string;
    courseId: string;
    storeId: string;
    organizationId: string;
    participantCount: number;
    selectedOptions?: Record<string, unknown>;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    fingerprintId?: string;
    visitSessionId?: string;
    nameKana?: string;
    gender?: string;
    birthDate?: Date;
    age?: number;
    referralSource?: string;
    referralSourceOther?: string;
    purpose?: string;
    purposeOther?: string;
  }): Promise<Reservation> {
    const {
      sessionId,
      customerId,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount,
      selectedOptions,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
      fingerprintId,
      visitSessionId,
    } = props;

    // 1. ビジネスルールのチェック
    const session = await this.sessionRepository.findById(sessionId);
    if (!session) {
      throw new SessionNotFoundException(sessionId);
    }

    if (!session.isBookable(new Date())) {
      throw new SessionNotBookableException(sessionId);
    }

    // コース情報を取得して定員チェック
    const course = await this.courseRepository.findById(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    const currentParticipantCount = await this.reservationRepository.countBySessionId(sessionId);

    if (currentParticipantCount + participantCount > course.capacity) {
      throw new SessionCapacityExceededException(sessionId);
    }

    // 2. 顧客情報の取得（非正規化用）
    let { name, email, phone } = props;
    if (!name || !email) {
      const customer = await this.customerRepository.findById(customerId);
      if (!customer) {
        throw new Error('Customer not found');
      }
      name = name || customer.name;
      email = email || customer.email;
      phone = phone || customer.phone;
    }

    // 3. 予約エンティティの作成と保存
    const reservation = Reservation.create({
      sessionId,
      customerId,
      name,
      email,
      phone,
      notes: props.notes,
      isOptIn: props.isOptIn,
      scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount,
      selectedOptions,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
      fingerprintId,
      visitSessionId,
      nameKana: props.nameKana,
      gender: props.gender,
      birthDate: props.birthDate,
      age: props.age,
      referralSource: props.referralSource,
      referralSourceOther: props.referralSourceOther,
      purpose: props.purpose,
      purposeOther: props.purposeOther,
    });

    await this.reservationRepository.create(reservation);

    // 4. 確認メールの送信
    this.sendConfirmationEmail(reservation).catch((error) => {
      this.logger.error(
        `Failed to send confirmation email for reservation ${reservation.id}`,
        error,
      );
    });

    return reservation;
  }

  /**
   * 予約確認メールを送信し、履歴を保存します。
   */
  async sendConfirmationEmail(reservation: Reservation): Promise<void> {
    const course = await this.courseRepository.findById(reservation.courseId);
    if (!course || !course.confirmationMailTemplateId) {
      return;
    }

    const template = await this.mailTemplateRepository.findById(course.confirmationMailTemplateId);
    if (!template || !template.isActive) {
      return;
    }

    const store = await this.storeRepository.findById(reservation.storeId);
    const session = await this.sessionRepository.findById(reservation.sessionId);
    const organization = await this.organizationRepository.findById(reservation.organizationId);

    if (!store || !session) {
      this.logger.warn(
        `Could not find required entities to send email for reservation ${reservation.id}`,
      );
      return;
    }

    const variables = buildReservationEmailVariables({
      reservation,
      course,
      store,
      organization,
      session,
    });

    const { title, body } = template.render(variables);

    // store.emailsがあればBCCに追加
    const storeEmails = store.emails;
    const bcc = storeEmails.length > 0 ? [...storeEmails] : undefined;
    const { messageId } = await this.mailService.sendWithTemplate(reservation.email, title, body, {
      bcc,
      fromName: store.name,
    });

    const history = ReservationEmailHistory.create({
      reservationId: reservation.id,
      mailTemplateId: template.id,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      direction: EmailDirection.SENT,
      sentAt: new Date(),
      title,
      content: body,
      fromEmail:
        process.env.SMTP_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      toEmail: reservation.email,
      messageId,
    });

    await this.emailHistoryRepository.create(history);
  }

  /**
   * 一般公開用：顧客を作成または特定し、予約を作成します。
   */
  async createReservationWithCustomer(props: {
    organizationId: string;
    sessionId: string;
    customerName?: string;
    customerEmail: string;
    customerPhone?: string;
    customerNameKana?: string;
    customerGender?: string;
    customerBirthDate?: string;
    customerAge?: number;
    referralSource?: string;
    referralSourceOther?: string;
    purpose?: string;
    purposeOther?: string;
    notes?: string;
    isOptIn?: boolean;
    participantCount: number;
    selectedOptions?: Record<string, unknown>;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    fingerprintId?: string;
    visitSessionId?: string;
  }): Promise<{ reservation: Reservation; customer: Customer }> {
    const {
      organizationId,
      sessionId,
      customerName,
      customerEmail,
      customerPhone,
      customerNameKana,
      customerGender,
      customerBirthDate,
      customerAge,
      referralSource,
      referralSourceOther,
      purpose,
      purposeOther,
      notes,
      isOptIn,
      participantCount,
      selectedOptions,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
      fingerprintId,
      visitSessionId,
    } = props;

    // 1. 予約枠の確認
    const sessionWithDetails = await this.sessionRepository.findByIdWithDetails(sessionId);
    if (!sessionWithDetails || sessionWithDetails.session.organizationId !== organizationId) {
      throw new Error('Session not found');
    }

    const { session, courseId, storeId } = sessionWithDetails;

    if (!session.isActive) {
      throw new Error('This session is not active');
    }
    if (session.startAt < new Date()) {
      throw new Error('This session has already started');
    }

    // コース情報を取得してチェック
    const course = await this.courseRepository.findById(courseId);
    if (!course) {
      throw new Error('Course not found');
    }

    // コースの公開状態チェック
    if (!course.isActive) {
      throw new Error('This course is not active');
    }

    const now = new Date();
    if (course.validStartAt && course.validStartAt > now) {
      throw new Error('This course has not been published yet');
    }
    if (course.validEndAt && course.validEndAt < now) {
      throw new Error('This course publication period has ended');
    }

    // 予約受付期間のチェック
    // acceptStartDays: 予約枠開始日の何日前から予約を受け付けるか
    // acceptHours: 予約枠開始時刻の何時間前まで予約を受け付けるか
    if (course.acceptStartDays !== undefined && course.acceptStartDays !== null) {
      const acceptStartDate = new Date(session.startAt);
      acceptStartDate.setDate(acceptStartDate.getDate() - course.acceptStartDays);
      acceptStartDate.setHours(0, 0, 0, 0); // 日付の開始時刻に設定

      if (now < acceptStartDate) {
        throw new Error(
          `Reservations for this session are not yet accepted. Reservations will be accepted from ${acceptStartDate.toLocaleDateString()}.`,
        );
      }
    }

    if (course.acceptHours !== undefined && course.acceptHours !== null) {
      const acceptDeadline = new Date(session.startAt);
      acceptDeadline.setHours(acceptDeadline.getHours() - course.acceptHours);

      if (now > acceptDeadline) {
        throw new Error(
          `Reservation deadline has passed. Reservations must be made at least ${course.acceptHours} hours before the session starts.`,
        );
      }
    }

    // 2. 定員チェック
    const existingReservations = await this.reservationRepository.findBySessionId(session.id);
    const currentParticipants = existingReservations
      .filter((r) => r.status !== 'CANCELLED')
      .reduce((sum, r) => sum + r.participantCount, 0);

    if (currentParticipants + participantCount > course.capacity) {
      throw new Error('Session capacity exceeded');
    }

    // 3. 顧客の特定または作成
    let customer = await this.customerRepository.findByEmail(customerEmail, organizationId);
    if (!customer) {
      customer = Customer.create({
        name: customerName || customerEmail,
        email: customerEmail,
        phone: customerPhone,
        nameKana: customerNameKana,
        gender: customerGender,
        birthDate: customerBirthDate ? new Date(customerBirthDate) : undefined,
        age: customerAge,
        storeId,
        organizationId,
      });
      await this.customerRepository.save(customer);
    }

    // 4. 予約の作成
    const reservation = Reservation.create({
      sessionId: session.id,
      customerId: customer.id,
      name: customerName,
      email: customerEmail,
      phone: customerPhone,
      nameKana: customerNameKana,
      gender: customerGender,
      birthDate: customerBirthDate ? new Date(customerBirthDate) : undefined,
      age: customerAge,
      referralSource,
      referralSourceOther,
      purpose,
      purposeOther,
      notes,
      isOptIn,
      scheduleId: session.scheduleId,
      courseId,
      storeId,
      organizationId,
      participantCount,
      selectedOptions,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
      fingerprintId,
      visitSessionId,
    });

    await this.reservationRepository.create(reservation);

    // 5. 確認メールの送信
    const store = await this.storeRepository.findById(storeId);
    if (store) {
      this.sendConfirmationEmailExtended(reservation, course, store, session).catch((error) => {
        this.logger.error(
          `Failed to send confirmation email for reservation ${reservation.id}`,
          error,
        );
      });
    }

    return { reservation, customer };
  }

  private async sendConfirmationEmailExtended(
    reservation: Reservation,
    course: Course,
    store: Store,
    session: Session,
  ): Promise<void> {
    // store.emailsがあればBCCに追加
    const storeEmails = store.emails;
    const bcc = storeEmails.length > 0 ? [...storeEmails] : undefined;

    if (!course.confirmationMailTemplateId) {
      await this.mailService.sendReservationConfirmation(
        reservation.email,
        reservation.name || '',
        course.name,
        store.name,
        session.startAt,
        session.startAt,
        session.endAt,
        reservation.participantCount,
        { bcc, fromName: store.name },
      );
      return;
    }

    const template = await this.mailTemplateRepository.findById(course.confirmationMailTemplateId);
    if (!template || !template.isActive) {
      await this.mailService.sendReservationConfirmation(
        reservation.email,
        reservation.name || '',
        course.name,
        store.name,
        session.startAt,
        session.startAt,
        session.endAt,
        reservation.participantCount,
        { bcc, fromName: store.name },
      );
      return;
    }

    const organization = await this.organizationRepository.findById(reservation.organizationId);

    const variables = buildReservationEmailVariables({
      reservation,
      course,
      store,
      organization,
      session,
    });

    const { title, body } = template.render(variables);

    const { messageId } = await this.mailService.sendWithTemplate(reservation.email, title, body, {
      bcc,
      fromName: store.name,
    });

    const history = ReservationEmailHistory.create({
      reservationId: reservation.id,
      mailTemplateId: template.id,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      direction: EmailDirection.SENT,
      sentAt: new Date(),
      title,
      content: body,
      fromEmail:
        process.env.SMTP_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      toEmail: reservation.email,
      messageId,
    });

    await this.emailHistoryRepository.create(history);
  }

  /**
   * キャンセルメールを送信し、履歴を保存します。
   * テンプレートが設定されている場合のみ送信します。
   */
  async sendCancelEmail(
    reservation: Reservation,
    course: Course,
    store: Store,
    session: Session,
  ): Promise<void> {
    // テンプレートが設定されていない場合は送信しない
    if (!course.cancelMailTemplateId) {
      this.logger.debug(
        `Cancel mail template not set for course ${course.id}, skipping email send`,
      );
      return;
    }

    const template = await this.mailTemplateRepository.findById(course.cancelMailTemplateId);
    if (!template || !template.isActive) {
      this.logger.debug(
        `Cancel mail template ${course.cancelMailTemplateId} not found or inactive, skipping email send`,
      );
      return;
    }

    const organization = await this.organizationRepository.findById(reservation.organizationId);

    const variables = buildReservationEmailVariables({
      reservation,
      course,
      store,
      organization,
      session,
    });

    const { title, body } = template.render(variables);

    // store.emailsがあればBCCに追加
    const storeEmails = store.emails;
    const bcc = storeEmails.length > 0 ? [...storeEmails] : undefined;

    const { messageId } = await this.mailService.sendWithTemplate(reservation.email, title, body, {
      bcc,
      fromName: store.name,
    });

    const history = ReservationEmailHistory.create({
      reservationId: reservation.id,
      mailTemplateId: template.id,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      direction: EmailDirection.SENT,
      sentAt: new Date(),
      title,
      content: body,
      fromEmail:
        process.env.SMTP_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      toEmail: reservation.email,
      messageId,
    });

    await this.emailHistoryRepository.create(history);
  }

  /**
   * 既存予約に対して手動でメールを送信し、履歴を保存します。
   */
  async sendManualEmail(props: {
    reservationId: string;
    to: string;
    title: string;
    body: string;
    mailTemplateId?: string;
  }): Promise<void> {
    const { reservationId, to, title, body, mailTemplateId } = props;

    const reservation = await this.reservationRepository.findById(reservationId);
    if (!reservation) {
      throw new Error('Reservation not found');
    }

    // store.emailsがあればBCCに追加
    const store = await this.storeRepository.findById(reservation.storeId);
    const storeEmails = store?.emails ?? [];
    const bcc = storeEmails.length > 0 ? [...storeEmails] : undefined;

    const { messageId } = await this.mailService.sendWithTemplate(to, title, body, {
      bcc,
      fromName: store?.name,
    });

    const history = ReservationEmailHistory.create({
      reservationId,
      mailTemplateId,
      storeId: reservation.storeId,
      organizationId: reservation.organizationId,
      direction: EmailDirection.SENT,
      sentAt: new Date(),
      title,
      content: body,
      fromEmail:
        process.env.SMTP_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      toEmail: to,
      messageId,
    });

    await this.emailHistoryRepository.create(history);
  }
}
