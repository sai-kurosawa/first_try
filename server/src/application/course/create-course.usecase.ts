import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { CreateCourseDto, CourseResponseDto } from './dto/course.dto';
import { ReservationFormFieldDto } from './dto/reservation-form-field.dto';
import { Course } from '../../domain/course/course.entity';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { SESSION_REPOSITORY, SessionRepository } from '../../domain/session/session.repository';
import { HOLIDAY_REPOSITORY, HolidayRepository } from '../../domain/holiday/holiday.repository';
import { Schedule } from '../../domain/schedule/schedule.entity';
import { SessionFactory } from '../../domain/session/session.factory';
import { ScheduleResponseDto } from '../schedule/dto/schedule.dto';

@Injectable()
export class CreateCourseUseCase {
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
    private readonly sessionFactory: SessionFactory,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: CreateCourseDto, user: UserContext): Promise<CourseResponseDto> {
    // ユーザーがアクセス可能な店舗IDを取得
    const storeIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdを直接使用（フロントエンドのselectedStoreIdから送信）
    const storeId = dto.storeId;

    // storeIdsにstoreIdが含まれているか検証
    if (storeIds.length === 0 || !storeIds.includes(storeId)) {
      throw new NotFoundException('Store access denied');
    }

    // categoryIdが指定されている場合のみ検証
    if (dto.categoryId) {
      const category = await this.categoryRepository.findById(dto.categoryId);
      if (!category) {
        throw new NotFoundException(`Category with id ${dto.categoryId} not found`);
      }
      if (category.organizationId !== user.organizationId) {
        throw new NotFoundException(`Category with id ${dto.categoryId} not found`);
      }
      if (category.storeId !== storeId) {
        throw new NotFoundException(`Category does not belong to the selected store`);
      }
    }

    const course = Course.create({
      ...dto,
      organizationId: user.organizationId,
      storeId,
      validStartAt:
        dto.validStartAt && dto.validStartAt.trim() !== '' ? new Date(dto.validStartAt) : undefined,
      validEndAt:
        dto.validEndAt && dto.validEndAt.trim() !== '' ? new Date(dto.validEndAt) : undefined,
      reservationFormFields: dto.reservationFormFields
        ? (dto.reservationFormFields as unknown as Record<string, unknown>)
        : undefined,
    });

    const createdCourse = await this.courseRepository.create(course);

    // リマインダーメールテンプレートを作成
    if (dto.reminderMailTemplates && dto.reminderMailTemplates.length > 0) {
      await this.prisma.courseReminderMailTemplate.createMany({
        data: dto.reminderMailTemplates.map((template) => ({
          courseId: createdCourse.id,
          mailTemplateId: template.mailTemplateId,
          hoursBefore: template.hoursBefore,
          storeId,
          organizationId: user.organizationId,
        })),
      });
    }

    // 祝日を取得
    const [holidays] = await this.holidayRepository.findAllByOrganizationId(user.organizationId, {
      filter: { storeId },
    });

    // スケジュールを作成
    const scheduleResponseDtos: ScheduleResponseDto[] = [];
    if (dto.schedules && dto.schedules.length > 0) {
      for (const scheduleInput of dto.schedules) {
        const schedule = Schedule.create({
          courseId: createdCourse.id,
          storeId,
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

        // Generate sessions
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

    // リマインダーメールテンプレートを取得
    const reminderMailTemplates = await this.prisma.courseReminderMailTemplate.findMany({
      where: { courseId: createdCourse.id },
      orderBy: { createdAt: 'asc' },
      select: { mailTemplateId: true, hoursBefore: true },
    });
    const reminderMailTemplatesList = reminderMailTemplates.map((t) => ({
      mailTemplateId: t.mailTemplateId,
      hoursBefore: t.hoursBefore,
    }));

    return new CourseResponseDto({
      id: createdCourse.id,
      name: createdCourse.name,
      description: createdCourse.description,
      categoryId: createdCourse.categoryId,
      storeId: createdCourse.storeId,
      rank: createdCourse.rank,
      capacity: createdCourse.capacity,
      duration: createdCourse.duration,
      basePrice: createdCourse.basePrice,
      organizationId: createdCourse.organizationId,
      requirements: createdCourse.requirements,
      itemsToBring: createdCourse.itemsToBring,
      notes: createdCourse.notes,
      imageUrl: createdCourse.imageUrl,
      videoUrl: createdCourse.videoUrl,
      courseListImageUrl: createdCourse.courseListImageUrl,
      courseListDescription: createdCourse.courseListDescription,
      isActive: createdCourse.isActive,
      validStartAt: createdCourse.validStartAt,
      validEndAt: createdCourse.validEndAt,
      isCancellable: createdCourse.isCancellable,
      cancelHours: createdCourse.cancelHours,
      acceptStartDays: createdCourse.acceptStartDays,
      acceptHours: createdCourse.acceptHours,
      reservationFormFields: createdCourse.reservationFormFields as
        | ReservationFormFieldDto[]
        | null
        | undefined,
      bookingPageDescription: createdCourse.bookingPageDescription,
      showName: createdCourse.showName,
      showNameKana: createdCourse.showNameKana,
      showGender: createdCourse.showGender,
      showBirthDate: createdCourse.showBirthDate,
      showAge: createdCourse.showAge,
      showPhone: createdCourse.showPhone,
      showNotes: createdCourse.showNotes,
      showReferralSource: createdCourse.showReferralSource,
      showPurpose: createdCourse.showPurpose,
      showParticipantCount: createdCourse.showParticipantCount,
      confirmationMailTemplateId: createdCourse.confirmationMailTemplateId,
      cancelMailTemplateId: createdCourse.cancelMailTemplateId,
      reminderMailTemplates: reminderMailTemplatesList,
      schedules: scheduleResponseDtos,
      createdAt: createdCourse.createdAt,
      updatedAt: createdCourse.updatedAt,
    });
  }
}
