import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { CourseResponseDto } from './dto/course.dto';
import { ReservationFormFieldDto } from './dto/reservation-form-field.dto';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { PrismaService } from '../../infrastructure/persistence/prisma.service';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';
import { SCHEDULE_REPOSITORY, ScheduleRepository } from '../../domain/schedule/schedule.repository';
import { ScheduleResponseDto } from '../schedule/dto/schedule.dto';

@Injectable()
export class GetCourseUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
    @Inject(SCHEDULE_REPOSITORY)
    private readonly scheduleRepository: ScheduleRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(id: string, user: UserContext): Promise<CourseResponseDto> {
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

    const category = course.categoryId
      ? await this.categoryRepository.findById(course.categoryId)
      : null;
    const store = await this.storeRepository.findById(course.storeId);

    // リマインダーメールテンプレートを取得
    const reminderMailTemplates = await this.prisma.courseReminderMailTemplate.findMany({
      where: { courseId: course.id },
      orderBy: { createdAt: 'asc' },
      select: { mailTemplateId: true, hoursBefore: true },
    });
    const reminderMailTemplatesList = reminderMailTemplates.map((t) => ({
      mailTemplateId: t.mailTemplateId,
      hoursBefore: t.hoursBefore,
    }));

    // スケジュールを取得
    const [schedules] = await this.scheduleRepository.findAllByOrganizationId(user.organizationId, {
      filter: { courseId: course.id },
    });
    const scheduleResponseDtos = schedules.map(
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
    );

    return new CourseResponseDto({
      id: course.id,
      name: course.name,
      description: course.description,
      categoryId: course.categoryId,
      categoryName: category?.name,
      storeId: course.storeId,
      storeName: store?.name,
      rank: course.rank,
      capacity: course.capacity,
      duration: course.duration,
      basePrice: course.basePrice,
      organizationId: course.organizationId,
      requirements: course.requirements,
      itemsToBring: course.itemsToBring,
      notes: course.notes,
      imageUrl: course.imageUrl,
      videoUrl: course.videoUrl,
      courseListImageUrl: course.courseListImageUrl,
      courseListDescription: course.courseListDescription,
      isActive: course.isActive,
      validStartAt: course.validStartAt,
      validEndAt: course.validEndAt,
      isCancellable: course.isCancellable,
      cancelHours: course.cancelHours,
      acceptStartDays: course.acceptStartDays,
      acceptHours: course.acceptHours,
      reservationFormFields: course.reservationFormFields as
        | ReservationFormFieldDto[]
        | null
        | undefined,
      bookingPageDescription: course.bookingPageDescription,
      showName: course.showName,
      showNameKana: course.showNameKana,
      showGender: course.showGender,
      showBirthDate: course.showBirthDate,
      showAge: course.showAge,
      showPhone: course.showPhone,
      showNotes: course.showNotes,
      showReferralSource: course.showReferralSource,
      showPurpose: course.showPurpose,
      showParticipantCount: course.showParticipantCount,
      confirmationMailTemplateId: course.confirmationMailTemplateId,
      cancelMailTemplateId: course.cancelMailTemplateId,
      reminderMailTemplates: reminderMailTemplatesList,
      schedules: scheduleResponseDtos,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
    });
  }
}
