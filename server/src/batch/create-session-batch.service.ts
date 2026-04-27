import { Injectable, Logger, Inject } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../domain/session/session.repository';
import { COURSE_REPOSITORY, CourseRepository } from '../domain/course/course.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../domain/holiday/holiday.repository';
import { SessionFactory } from '../domain/session/session.factory';

@Injectable()
export class CreateSessionBatchService {
  private readonly logger = new Logger(CreateSessionBatchService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    private readonly sessionFactory: SessionFactory,
  ) {}

  async execute(): Promise<{
    success: boolean;
    processedCount: number;
    createdCount: number;
    skippedCount: number;
    errorCount: number;
    duration: number;
  }> {
    this.logger.log('Starting session creation batch job');
    const startTime = Date.now();

    let processedCount = 0;
    let createdCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    try {
      // すべてのアクティブなスケジュールを取得
      const allSchedules = await this.prisma.schedule.findMany({
        where: { isActive: true },
      });

      this.logger.log(`Found ${allSchedules.length} active schedules`);

      for (const scheduleData of allSchedules) {
        try {
          const schedule = await this.scheduleRepository.findById(scheduleData.id);
          if (!schedule) {
            this.logger.warn(`Schedule ${scheduleData.id} not found, skipping`);
            skippedCount++;
            continue;
          }

          // 既存の予約枠を取得
          const existingSessions = await this.sessionRepository.findByScheduleId(
            schedule.id,
            schedule.organizationId,
          );

          // リカレンスパターンがない場合、既に予約枠が存在する場合は何も作成しない
          if (!schedule.recurrencePattern && existingSessions.length > 0) {
            this.logger.debug(
              `Schedule ${schedule.id} has no recurrence pattern and already has sessions, skipping`,
            );
            skippedCount++;
            continue;
          }

          // 最後の予約枠の日時を取得（なければスケジュールの開始日時から）
          // 注意: 個別で削除された予約枠（中間の予約枠）は再作成されません
          // これは意図的な削除である可能性があるためです
          let startFrom: Date;
          if (existingSessions.length > 0) {
            // 最後の予約枠の開始日時を取得
            const lastSession = existingSessions.sort(
              (a, b) => b.startAt.getTime() - a.startAt.getTime(),
            )[0];
            // 最後の予約枠の翌日をstartFromとして設定
            // SessionFactoryが曜日マッチングやbiweeklyの2週間間隔チェックを行うので
            // バッチ処理側では単純に翌日を渡すだけでOK
            startFrom = new Date(lastSession.startAt);
            startFrom.setDate(startFrom.getDate() + 1);
          } else {
            // 予約枠がない場合は、recurrenceStartAtがあればそれを使用、なければ現在日時から
            if (schedule.recurrenceStartAt) {
              startFrom = new Date(schedule.recurrenceStartAt);
            } else {
              startFrom = new Date();
            }
          }

          // recurrenceCountが設定されている場合、既存セッション数が上限に達していたらスキップ
          if (schedule.recurrenceCount && existingSessions.length >= schedule.recurrenceCount) {
            this.logger.debug(
              `Schedule ${schedule.id} has reached recurrenceCount limit (${existingSessions.length}/${schedule.recurrenceCount}), skipping`,
            );
            skippedCount++;
            continue;
          }

          // コース情報を取得
          const course = await this.courseRepository.findById(schedule.courseId);
          if (!course) {
            this.logger.warn(
              `Course ${schedule.courseId} not found for schedule ${schedule.id}, skipping`,
            );
            skippedCount++;
            continue;
          }

          // 祝日を取得
          const [holidays] = await this.holidayRepository.findAllByOrganizationId(
            schedule.organizationId,
            {
              filter: { storeId: schedule.storeId },
            },
          );

          // 新しい予約枠を生成
          const newSessions = this.sessionFactory.createSessionsFromScheduleWithStartDate(
            schedule,
            startFrom,
            holidays,
          );

          // 既存の予約枠と重複チェック（同じ開始日時の予約枠が存在しないか）
          const existingStartTimes = new Set(existingSessions.map((s) => s.startAt.getTime()));
          let sessionsToCreate = newSessions.filter(
            (session) => !existingStartTimes.has(session.startAt.getTime()),
          );

          // recurrenceCountが設定されている場合、残り作成可能数で制限
          if (schedule.recurrenceCount) {
            const remainingCount = schedule.recurrenceCount - existingSessions.length;
            if (remainingCount > 0 && sessionsToCreate.length > remainingCount) {
              this.logger.debug(
                `Limiting sessions for schedule ${schedule.id} to ${remainingCount} (recurrenceCount: ${schedule.recurrenceCount}, existing: ${existingSessions.length})`,
              );
              sessionsToCreate = sessionsToCreate.slice(0, remainingCount);
            }
          }

          if (sessionsToCreate.length === 0) {
            this.logger.debug(`No new sessions to create for schedule ${schedule.id}`);
            skippedCount++;
            continue;
          }

          // 予約枠を作成
          for (const session of sessionsToCreate) {
            await this.sessionRepository.create(session);
            createdCount++;
          }

          this.logger.log(
            `Created ${sessionsToCreate.length} sessions for schedule ${schedule.id}`,
          );
          processedCount++;
        } catch (error) {
          errorCount++;
          this.logger.error(
            `Failed to process schedule ${scheduleData.id}: ${error.message}`,
            error.stack,
          );
        }
      }

      const duration = Date.now() - startTime;
      this.logger.log(
        `Session creation batch job completed: ${processedCount} processed, ${createdCount} created, ${skippedCount} skipped, ${errorCount} errors (${duration}ms)`,
      );

      return {
        success: true,
        processedCount,
        createdCount,
        skippedCount,
        errorCount,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Error in session creation batch job', error);
      return {
        success: false,
        processedCount,
        createdCount,
        skippedCount,
        errorCount: errorCount + 1,
        duration,
      };
    }
  }
}
