import { Injectable, Logger, Inject } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { addHours, subHours } from 'date-fns';
import { ReservationStatus } from '../domain/reservation/reservation.entity';
import { buildReservationEmailVariables } from '../domain/reservation/reservation-email-variables.util';
import {
  ReservationEmailHistory,
  EmailDirection,
} from '../domain/reservation-email-history/reservation-email-history.entity';
import { MAIL_SERVICE, MailService } from '../domain/mail/mail.service';
import {
  RESERVATION_EMAIL_HISTORY_REPOSITORY,
  ReservationEmailHistoryRepository,
} from '../domain/reservation-email-history/reservation-email-history.repository';
import { MailTemplate } from '../domain/mail-template/mail-template.entity';
import { Reservation } from '../domain/reservation/reservation.entity';
import { Course } from '../domain/course/course.entity';
import { Store } from '../domain/store/store.entity';
import { Organization } from '../domain/organization/organization.entity';
import { Session } from '../domain/session/session.entity';

@Injectable()
export class SendReminderMailBatchService {
  private readonly logger = new Logger(SendReminderMailBatchService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(MAIL_SERVICE)
    private readonly mailService: MailService,
    @Inject(RESERVATION_EMAIL_HISTORY_REPOSITORY)
    private readonly emailHistoryRepository: ReservationEmailHistoryRepository,
  ) {}

  async execute(): Promise<{
    success: boolean;
    sentCount: number;
    skippedCount: number;
    errorCount: number;
    duration: number;
  }> {
    this.logger.log('Starting reminder mail batch job');
    const startTime = Date.now();

    let sentCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    try {
      const now = new Date();

      // すべてのリマインダーテンプレートを取得
      const reminderTemplates = await this.prisma.courseReminderMailTemplate.findMany({
        include: {
          course: true,
          mailTemplate: true,
        },
        where: {
          mailTemplate: {
            isActive: true,
          },
        },
      });

      this.logger.log(`Found ${reminderTemplates.length} active reminder templates`);

      if (reminderTemplates.length === 0) {
        this.logger.warn('No active reminder templates found. No reminder mails will be sent.');
      }

      for (const template of reminderTemplates) {
        if (!template.mailTemplate || !template.mailTemplate.isActive) {
          continue;
        }

        // hoursBefore時間後までの予約枠を取得
        const targetTime = addHours(now, template.hoursBefore);

        this.logger.log(
          `Processing template ${template.mailTemplate.name} for target time ${targetTime.toISOString()} (hoursBefore: ${template.hoursBefore})`,
        );

        // 該当時間範囲の予約枠を取得
        const sessions = await this.prisma.session.findMany({
          where: {
            courseId: template.courseId,
            startAt: {
              gt: now,
              lte: targetTime,
            },
          },
          include: {
            reservations: {
              where: {
                status: ReservationStatus.NEW,
              },
            },
          },
        });

        this.logger.log(
          `Found ${sessions.length} sessions for course ${template.courseId} on target date`,
        );

        if (sessions.length === 0) {
          this.logger.log(
            `No sessions found for course ${template.courseId} within target time ${targetTime.toISOString()}`,
          );
        }

        for (const session of sessions) {
          this.logger.log(
            `Processing session ${session.id} with ${session.reservations.length} NEW reservations`,
          );

          if (session.reservations.length === 0) {
            this.logger.log(`Session ${session.id} has no NEW reservations, skipping`);
            continue;
          }

          for (const reservation of session.reservations) {
            // リマインダー送信タイミング（セッション開始のhoursBefore時間前）を過ぎて1時間以上経過していたらスキップ
            const reminderTime = subHours(session.startAt, template.hoursBefore);
            const reminderGracePeriod = addHours(reminderTime, 2);
            if (now > reminderGracePeriod) {
              skippedCount++;
              this.logger.log(
                `Skipping reservation ${reservation.id} - reminder time (${reminderTime.toISOString()}) has passed by more than 1 hour`,
              );
              continue;
            }

            // 既に送信済みかチェック（同一テンプレート＋同一hoursBefore の組み合わせ）
            const alreadySent = await this.prisma.reservationEmailHistory.findFirst({
              where: {
                reservationId: reservation.id,
                mailTemplateId: template.mailTemplateId,
                hoursBefore: template.hoursBefore,
              },
            });

            if (alreadySent) {
              skippedCount++;
              this.logger.log(
                `Skipping reservation ${reservation.id} - reminder mail already sent`,
              );
              continue;
            }

            try {
              await this.sendReminderMail(
                reservation,
                session,
                template.mailTemplate,
                template.hoursBefore,
              );
              sentCount++;
              this.logger.log(
                `Sent reminder mail to ${reservation.email} for reservation ${reservation.id}`,
              );
            } catch (error) {
              errorCount++;
              const errorMessage = error instanceof Error ? error.message : String(error);
              const errorStack = error instanceof Error ? error.stack : undefined;
              this.logger.error(
                `Failed to send reminder mail to ${reservation.email} for reservation ${reservation.id}: ${errorMessage}`,
                errorStack,
              );
              // エラーの詳細をログに記録
              if (error instanceof Error && error.stack) {
                this.logger.error(`Error stack: ${error.stack}`);
              }
            }
          }
        }
      }

      const duration = Date.now() - startTime;
      this.logger.log(
        `Reminder mail batch job completed: ${sentCount} sent, ${skippedCount} skipped, ${errorCount} errors (${duration}ms)`,
      );

      return {
        success: true,
        sentCount,
        skippedCount,
        errorCount,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Error in reminder mail batch job', error);
      return {
        success: false,
        sentCount,
        skippedCount,
        errorCount: errorCount + 1,
        duration,
      };
    }
  }

  private async sendReminderMail(
    reservation: any,
    session: any,
    templateData: any,
    hoursBefore: number,
  ): Promise<void> {
    // 関連データを取得
    const courseData = await this.prisma.course.findUnique({
      where: { id: reservation.courseId },
    });

    const storeData = await this.prisma.store.findUnique({
      where: { id: reservation.storeId },
    });

    const organizationData = await this.prisma.organization.findUnique({
      where: { id: reservation.organizationId },
    });

    if (!courseData || !storeData || !session) {
      throw new Error('Required entities not found');
    }

    // エンティティを再構成
    const course = Course.reconstitute({
      id: courseData.id,
      name: courseData.name,
      description: courseData.description,
      categoryId: courseData.categoryId ?? undefined,
      storeId: courseData.storeId,
      capacity: courseData.capacity,
      duration: courseData.duration,
      basePrice: Number(courseData.basePrice),
      organizationId: courseData.organizationId,
      requirements: courseData.requirements ?? undefined,
      itemsToBring: courseData.itemsToBring ?? undefined,
      notes: courseData.notes ?? undefined,
      isActive: courseData.isActive,
      isCancellable: courseData.isCancellable,
      createdAt: courseData.createdAt,
      updatedAt: courseData.updatedAt,
    });

    const store = Store.reconstitute({
      id: storeData.id,
      code: storeData.code,
      name: storeData.name,
      organizationId: storeData.organizationId,
      isActive: storeData.isActive,
      createdAt: storeData.createdAt,
      updatedAt: storeData.updatedAt,
    });

    const organization = organizationData
      ? Organization.reconstitute({
          id: organizationData.id,
          code: organizationData.code,
          name: organizationData.name,
          isActive: organizationData.isActive,
          createdAt: organizationData.createdAt,
          updatedAt: organizationData.updatedAt,
        })
      : null;

    // reservationにscheduleIdが含まれていることを確認
    if (!reservation.scheduleId) {
      throw new Error(`Reservation ${reservation.id} does not have scheduleId`);
    }

    const reservationEntity = Reservation.reconstitute({
      id: reservation.id,
      sessionId: reservation.sessionId,
      customerId: reservation.customerId,
      name: reservation.name,
      email: reservation.email,
      phone: reservation.phone,
      notes: reservation.notes,
      isOptIn: reservation.isOptIn,
      scheduleId: reservation.scheduleId,
      courseId: reservation.courseId,
      organizationId: reservation.organizationId,
      participantCount: reservation.participantCount,
      status: reservation.status as ReservationStatus,
      confirmationCode: reservation.confirmationCode,
      storeId: reservation.storeId,
      selectedOptions: reservation.selectedOptions,
      createdAt: reservation.createdAt,
      updatedAt: reservation.updatedAt,
    });

    // sessionにscheduleIdが含まれていることを確認
    if (!session.scheduleId) {
      throw new Error(`Session ${session.id} does not have scheduleId`);
    }

    const sessionEntity = Session.reconstitute({
      id: session.id,
      scheduleId: session.scheduleId,
      courseId: session.courseId,
      storeId: session.storeId,
      organizationId: session.organizationId,
      startAt: session.startAt,
      endAt: session.endAt,
      isActive: session.isActive,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    });

    const template = MailTemplate.reconstitute({
      id: templateData.id,
      name: templateData.name,
      titleTemplate: templateData.titleTemplate,
      bodyTemplate: templateData.bodyTemplate,
      organizationId: templateData.organizationId,
      storeId: templateData.storeId,
      isActive: templateData.isActive,
      createdAt: templateData.createdAt,
      updatedAt: templateData.updatedAt,
    });

    // メール変数を生成
    const variables = buildReservationEmailVariables({
      reservation: reservationEntity,
      course,
      store,
      organization,
      session: sessionEntity,
    });

    // テンプレートをレンダリング
    const { title, body } = template.render(variables);

    // store.emailsがあればBCCに追加
    const storeEmails = store?.emails ?? [];
    const bcc = storeEmails.length > 0 ? [...storeEmails] : undefined;

    // メール送信
    const { messageId } = await this.mailService.sendWithTemplate(reservation.email, title, body, {
      bcc,
      fromName: store?.name,
    });

    // 履歴を保存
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
      hoursBefore,
      messageId,
    });

    await this.emailHistoryRepository.create(history);
  }
}
