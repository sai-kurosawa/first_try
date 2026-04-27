import { Inject, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { UpdateCourseDto, CourseResponseDto } from './dto/course.dto';
import { ReservationFormFieldDto } from './dto/reservation-form-field.dto';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../../domain/reservation/reservation.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { SessionFactory } from '../../domain/session/session.factory';
import { ScheduleResponseDto } from '../schedule/dto/schedule.dto';

@Injectable()
export class UpdateCourseUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,
    @Inject(HOLIDAY_REPOSITORY)
    private readonly holidayRepository: HolidayRepository,
    @Inject(RESERVATION_REPOSITORY)
    private readonly reservationRepository: ReservationRepository,
    private readonly sessionFactory: SessionFactory,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, dto: UpdateCourseDto, user: UserContext): Promise<CourseResponseDto> {
    const course = await this.courseRepository.findById(id);

    if (!course || course.organizationId !== user.organizationId) {
      throw new NotFoundException('Course not found');
    }

    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // ログインユーザーの所属店舗以外のコースにはアクセスできない
    // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
    if (storeIds.length === 0 || !storeIds.includes(course.storeId)) {
      throw new NotFoundException('Course not found');
    }

    // categoryIdが更新される場合、そのcategoryIdからstoreIdを取得
    let storeId = course.storeId;
    if (dto.categoryId && dto.categoryId !== course.categoryId) {
      const category = await this.categoryRepository.findById(dto.categoryId);
      if (!category) {
        throw new NotFoundException(`Category with id ${dto.categoryId} not found`);
      }
      if (category.organizationId !== user.organizationId) {
        throw new NotFoundException(`Category with id ${dto.categoryId} not found`);
      }

      // ログインユーザーの所属店舗以外のカテゴリーにはアクセスできない
      // storeIdsが空の場合は、ユーザーがどの店舗にも所属していないため、アクセスできない
      if (storeIds.length === 0 || !storeIds.includes(category.storeId)) {
        throw new NotFoundException(`Category with id ${dto.categoryId} not found`);
      }

      storeId = category.storeId;
    }

    const updateProps = { ...dto, storeId } as Record<string, unknown>;
    // reservationFormFieldsの型変換
    if (dto.reservationFormFields !== undefined) {
      updateProps.reservationFormFields = dto.reservationFormFields
        ? (dto.reservationFormFields as unknown as Record<string, unknown>)
        : null;
    }
    // 空文字列の場合はundefinedに変換
    if (dto.validStartAt && dto.validStartAt.trim() !== '') {
      updateProps.validStartAt = new Date(dto.validStartAt);
    } else {
      updateProps.validStartAt = undefined;
    }
    if (dto.validEndAt && dto.validEndAt.trim() !== '') {
      updateProps.validEndAt = new Date(dto.validEndAt);
    } else {
      updateProps.validEndAt = undefined;
    }

    course.update(updateProps);

    const updatedCourse = await this.courseRepository.update(course);

    // リマインダーメールテンプレートを更新
    if (dto.reminderMailTemplates !== undefined) {
      // 既存のリマインダーメールテンプレートを削除
      await this.prisma.courseReminderMailTemplate.deleteMany({
        where: { courseId: course.id },
      });

      // 新しいリマインダーメールテンプレートを作成
      if (dto.reminderMailTemplates.length > 0) {
        await this.prisma.courseReminderMailTemplate.createMany({
          data: dto.reminderMailTemplates.map((template) => ({
            courseId: course.id,
            mailTemplateId: template.mailTemplateId,
            hoursBefore: template.hoursBefore,
            storeId: storeId,
            organizationId: user.organizationId,
          })),
        });
      }
    }

    // 祝日を取得
    const [holidays] = await this.holidayRepository.findAllByOrganizationId(user.organizationId, {
      filter: { storeId: storeId },
    });

    // スケジュールを更新
    const scheduleResponseDtos: ScheduleResponseDto[] = [];
    if (dto.schedules !== undefined) {
      // 既存のスケジュールを取得
      const [existingSchedules] = await this.scheduleRepository.findAllByOrganizationId(
        user.organizationId,
        {
          filter: { courseId: course.id },
        },
      );

      const existingScheduleMap = new Map(existingSchedules.map((s) => [s.id, s]));
      const dtoScheduleIds = new Set(
        dto.schedules.map((s) => s.id).filter((id): id is string => !!id),
      );

      // 削除対象の事前チェック（予約あれば即エラー）
      for (const existingSchedule of existingSchedules) {
        if (!dtoScheduleIds.has(existingSchedule.id)) {
          const reservations = await this.reservationRepository.findByScheduleId(
            existingSchedule.id,
          );
          if (reservations.length > 0) {
            throw new BadRequestException(
              'このコースのスケジュールには予約が存在するため、スケジュールを削除できません。先に予約を削除してください。',
            );
          }
        }
      }

      // dto.schedules の各要素を処理（更新 or 新規）
      for (const scheduleInput of dto.schedules) {
        const existingSchedule = scheduleInput.id
          ? existingScheduleMap.get(scheduleInput.id)
          : undefined;

        if (existingSchedule) {
          // id が既存と一致 → 更新
          const updateProps = {
            startTime: scheduleInput.startTime,
            endTime: scheduleInput.endTime,
            recurrencePattern: scheduleInput.recurrencePattern,
            recurrenceStartAt:
              scheduleInput.recurrenceStartAt && scheduleInput.recurrenceStartAt.trim() !== ''
                ? new Date(scheduleInput.recurrenceStartAt)
                : undefined,
            recurrenceEndAt:
              scheduleInput.recurrenceEndAt && scheduleInput.recurrenceEndAt.trim() !== ''
                ? new Date(scheduleInput.recurrenceEndAt)
                : undefined,
            recurrenceCount: scheduleInput.recurrenceCount,
            exceptionDates: scheduleInput.exceptionDates,
          };
          const updatedSchedule = existingSchedule.update(updateProps);
          await this.scheduleRepository.update(updatedSchedule);

          // 未来の予約なしアクティブ予約枠を削除（手動で無効化された予約枠は保持）
          const existingSessions = await this.sessionRepository.findByScheduleId(
            existingSchedule.id,
            user.organizationId,
          );
          const now = new Date();
          for (const session of existingSessions) {
            if (session.startAt >= now && session.isActive) {
              const sessionReservations = await this.reservationRepository.findBySessionId(
                session.id,
              );
              if (sessionReservations.length === 0) {
                await this.sessionRepository.delete(session.id);
              }
            }
          }

          // 新予約枠生成（重複除外）
          const newSessions = this.sessionFactory.createSessionsFromSchedule(
            updatedSchedule,
            holidays,
          );
          const remainingSessions = await this.sessionRepository.findByScheduleId(
            existingSchedule.id,
            user.organizationId,
          );
          const existingStartTimes = new Set(remainingSessions.map((s) => s.startAt.getTime()));
          const sessionsToCreate = newSessions.filter(
            (s) => !existingStartTimes.has(s.startAt.getTime()),
          );
          for (const session of sessionsToCreate) {
            await this.sessionRepository.create(session);
          }

          scheduleResponseDtos.push(
            new ScheduleResponseDto({
              id: updatedSchedule.id,
              courseId: updatedSchedule.courseId,
              storeId: updatedSchedule.storeId,
              organizationId: updatedSchedule.organizationId,
              startTime: updatedSchedule.startTime,
              endTime: updatedSchedule.endTime,
              recurrencePattern: updatedSchedule.recurrencePattern,
              recurrenceStartAt: updatedSchedule.recurrenceStartAt,
              recurrenceEndAt: updatedSchedule.recurrenceEndAt,
              recurrenceCount: updatedSchedule.recurrenceCount,
              exceptionDates: updatedSchedule.exceptionDates,
              createdAt: updatedSchedule.createdAt,
              updatedAt: updatedSchedule.updatedAt,
            }),
          );
        } else {
          // id なし or 既存に存在しない → 新規作成
          const schedule = Schedule.create({
            courseId: course.id,
            storeId: storeId,
            organizationId: user.organizationId,
            startTime: scheduleInput.startTime,
            endTime: scheduleInput.endTime,
            recurrencePattern: scheduleInput.recurrencePattern,
            recurrenceStartAt:
              scheduleInput.recurrenceStartAt && scheduleInput.recurrenceStartAt.trim() !== ''
                ? new Date(scheduleInput.recurrenceStartAt)
                : undefined,
            recurrenceEndAt:
              scheduleInput.recurrenceEndAt && scheduleInput.recurrenceEndAt.trim() !== ''
                ? new Date(scheduleInput.recurrenceEndAt)
                : undefined,
            recurrenceCount: scheduleInput.recurrenceCount,
            exceptionDates: scheduleInput.exceptionDates,
          });

          await this.scheduleRepository.create(schedule);

          const sessions = this.sessionFactory.createSessionsFromSchedule(schedule, holidays);
          for (const session of sessions) {
            await this.sessionRepository.create(session);
          }

          scheduleResponseDtos.push(
            new ScheduleResponseDto({
              id: schedule.id,
              courseId: schedule.courseId,
              storeId: schedule.storeId,
              organizationId: schedule.organizationId,
              startTime: schedule.startTime,
              endTime: schedule.endTime,
              recurrencePattern: schedule.recurrencePattern,
              recurrenceStartAt: schedule.recurrenceStartAt,
              recurrenceEndAt: schedule.recurrenceEndAt,
              recurrenceCount: schedule.recurrenceCount,
              exceptionDates: schedule.exceptionDates,
              createdAt: schedule.createdAt,
              updatedAt: schedule.updatedAt,
            }),
          );
        }
      }

      // 削除対象の実際の削除
      for (const existingSchedule of existingSchedules) {
        if (!dtoScheduleIds.has(existingSchedule.id)) {
          const sessions = await this.sessionRepository.findByScheduleId(
            existingSchedule.id,
            user.organizationId,
          );
          for (const session of sessions) {
            await this.sessionRepository.delete(session.id);
          }
          await this.scheduleRepository.delete(existingSchedule.id);
        }
      }
    } else {
      // schedulesがundefinedの場合は既存のスケジュールを取得
      const [existingSchedules] = await this.scheduleRepository.findAllByOrganizationId(
        user.organizationId,
        {
          filter: { courseId: course.id },
        },
      );
      scheduleResponseDtos.push(
        ...existingSchedules.map(
          (schedule) =>
            new ScheduleResponseDto({
              id: schedule.id,
              courseId: schedule.courseId,
              storeId: schedule.storeId,
              organizationId: schedule.organizationId,
              startTime: schedule.startTime,
              endTime: schedule.endTime,
              recurrencePattern: schedule.recurrencePattern,
              recurrenceStartAt: schedule.recurrenceStartAt,
              recurrenceEndAt: schedule.recurrenceEndAt,
              recurrenceCount: schedule.recurrenceCount,
              exceptionDates: schedule.exceptionDates,
              createdAt: schedule.createdAt,
              updatedAt: schedule.updatedAt,
            }),
        ),
      );
    }

    // リマインダーメールテンプレートを取得
    const reminderMailTemplates = await this.prisma.courseReminderMailTemplate.findMany({
      where: { courseId: updatedCourse.id },
      orderBy: { createdAt: 'asc' },
      select: { mailTemplateId: true, hoursBefore: true },
    });
    const reminderMailTemplatesList = reminderMailTemplates.map((t) => ({
      mailTemplateId: t.mailTemplateId,
      hoursBefore: t.hoursBefore,
    }));

    return new CourseResponseDto({
      id: updatedCourse.id,
      name: updatedCourse.name,
      description: updatedCourse.description,
      categoryId: updatedCourse.categoryId,
      storeId: updatedCourse.storeId,
      rank: updatedCourse.rank,
      capacity: updatedCourse.capacity,
      duration: updatedCourse.duration,
      basePrice: updatedCourse.basePrice,
      organizationId: updatedCourse.organizationId,
      requirements: updatedCourse.requirements,
      itemsToBring: updatedCourse.itemsToBring,
      notes: updatedCourse.notes,
      imageUrl: updatedCourse.imageUrl,
      videoUrl: updatedCourse.videoUrl,
      courseListImageUrl: updatedCourse.courseListImageUrl,
      courseListDescription: updatedCourse.courseListDescription,
      isActive: updatedCourse.isActive,
      validStartAt: updatedCourse.validStartAt,
      validEndAt: updatedCourse.validEndAt,
      isCancellable: updatedCourse.isCancellable,
      cancelHours: updatedCourse.cancelHours,
      acceptStartDays: updatedCourse.acceptStartDays,
      acceptHours: updatedCourse.acceptHours,
      reservationFormFields: updatedCourse.reservationFormFields as
        | ReservationFormFieldDto[]
        | null
        | undefined,
      bookingPageDescription: updatedCourse.bookingPageDescription,
      showName: updatedCourse.showName,
      showNameKana: updatedCourse.showNameKana,
      showGender: updatedCourse.showGender,
      showBirthDate: updatedCourse.showBirthDate,
      showAge: updatedCourse.showAge,
      showPhone: updatedCourse.showPhone,
      showNotes: updatedCourse.showNotes,
      showReferralSource: updatedCourse.showReferralSource,
      showPurpose: updatedCourse.showPurpose,
      showParticipantCount: updatedCourse.showParticipantCount,
      confirmationMailTemplateId: updatedCourse.confirmationMailTemplateId,
      cancelMailTemplateId: updatedCourse.cancelMailTemplateId,
      reminderMailTemplates: reminderMailTemplatesList,
      schedules: scheduleResponseDtos,
      createdAt: updatedCourse.createdAt,
      updatedAt: updatedCourse.updatedAt,
    });
  }
}
