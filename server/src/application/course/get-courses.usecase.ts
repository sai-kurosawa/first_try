import { Inject, Injectable, ForbiddenException } from '@nestjs/common';
import {
  COURSE_REPOSITORY,
  CourseRepository,
  CourseFilter,
} from '../../domain/course/course.repository';
import { CourseResponseDto } from './dto/course.dto';
import { ReservationFormFieldDto } from './dto/reservation-form-field.dto';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/category/category.repository';
import { STORE_REPOSITORY, StoreRepository } from '../../domain/store/store.repository';
import { UserContext } from '@application/common/user-context';
import { StoreAccessService, STORE_ACCESS_SERVICE } from '@application/common/store-access.service';

@Injectable()
export class GetCoursesUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categoryRepository: CategoryRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
    @Inject(STORE_ACCESS_SERVICE)
    private readonly storeAccessService: StoreAccessService,
  ) {}

  async execute(
    user: UserContext,
    paginationParams?: {
      skip?: number;
      take?: number;
      filter?: CourseFilter;
      orderBy?: { [key: string]: 'asc' | 'desc' };
    },
  ): Promise<{ items: CourseResponseDto[]; total: number }> {
    // ユーザーがアクセス可能な店舗IDを取得
    const effectiveStoreIds = await this.storeAccessService.getEffectiveStoreIds(user);

    // storeIdの検証: ユーザーがアクセス可能なstoreIdか確認
    const filterStoreId = paginationParams?.filter?.storeId;
    if (
      filterStoreId &&
      (effectiveStoreIds.length === 0 || !effectiveStoreIds.includes(filterStoreId))
    ) {
      throw new ForbiddenException('Store not accessible');
    }

    const [courses, total] = await this.courseRepository.findAllByOrganizationId(
      user.organizationId,
      {
        ...paginationParams,
      },
    );

    const results = courses.map(
      (course) =>
        new CourseResponseDto({
          id: course.id,
          name: course.name,
          description: course.description,
          categoryId: course.categoryId,
          categoryName: course.categoryName,
          storeId: course.storeId,
          storeName: course.storeName,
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
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        }),
    );

    return { items: results, total };
  }
}
