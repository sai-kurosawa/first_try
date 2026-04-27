import { Inject, Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { COURSE_REPOSITORY, CourseRepository } from '../../domain/course/course.repository';
import { Course } from '../../domain/course/course.entity';
import { PublicCourseResponseDto } from './dto/general.dto';
import {
  OrganizationRepository,
  ORGANIZATION_REPOSITORY,
} from '../../domain/organization/organization.repository';
import { StoreRepository, STORE_REPOSITORY } from '../../domain/store/store.repository';

@Injectable()
export class GetPublicCoursesUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(organizationCode: string, storeCode: string): Promise<PublicCourseResponseDto[]> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const storeId = store.id;
    const [courses] = await this.courseRepository.findAllByOrganizationId(organizationId, {
      orderBy: { rank: 'asc' },
    });

    // Filter by isActive, publish dates, and storeId
    const now = new Date();
    const publishedCourses = courses.filter((course) => {
      if (course.storeId !== storeId) {
        return false;
      }
      if (!course.isActive) {
        return false;
      }
      if (course.validStartAt && course.validStartAt > now) {
        return false;
      }
      if (course.validEndAt && course.validEndAt < now) {
        return false;
      }
      return true;
    });

    // rank順にソート（同じrankの場合はcreatedAt順）
    publishedCourses.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank - b.rank;
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

    return publishedCourses.map(this.toDto);
  }

  private toDto(course: Course): PublicCourseResponseDto {
    return {
      id: course.id,
      name: course.name,
      description: course.description,
      storeId: course.storeId,
      categoryId: course.categoryId,
      rank: course.rank,
      capacity: course.capacity,
      duration: course.duration,
      basePrice: course.basePrice,
      requirements: course.requirements ?? undefined,
      itemsToBring: course.itemsToBring ?? undefined,
      notes: course.notes ?? undefined,
      imageUrl: course.imageUrl ?? undefined,
      videoUrl: course.videoUrl ?? undefined,
      courseListImageUrl: course.courseListImageUrl ?? undefined,
      courseListDescription: course.courseListDescription ?? undefined,
      isActive: course.isActive,
      validStartAt: course.validStartAt,
      validEndAt: course.validEndAt,
      isCancellable: course.isCancellable,
      cancelHours: course.cancelHours,
      acceptStartDays: course.acceptStartDays,
      acceptHours: course.acceptHours,
      reservationFormFields: course.reservationFormFields as
        | Array<{
            label: string;
            type: string;
            required: boolean;
            options?: string;
          }>
        | null
        | undefined,
      bookingPageDescription: course.bookingPageDescription ?? undefined,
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
    };
  }
}

@Injectable()
export class GetPublicCourseUseCase {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(ORGANIZATION_REPOSITORY)
    private readonly organizationRepository: OrganizationRepository,
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: StoreRepository,
  ) {}

  async execute(
    id: string,
    organizationCode: string,
    storeCode: string,
  ): Promise<PublicCourseResponseDto> {
    // 組織の検証
    const organization = await this.organizationRepository.findByCode(organizationCode);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }
    if (!organization.isActive) {
      throw new ForbiddenException('Organization is inactive');
    }
    const organizationId = organization.id;

    // 店舗の検証
    const store = await this.storeRepository.findByCode(storeCode, organizationId);
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    if (!store.isActive) {
      throw new NotFoundException('Store not found');
    }
    const storeId = store.id;
    const course = await this.courseRepository.findById(id);
    if (!course || course.organizationId !== organizationId) {
      throw new NotFoundException('Course not found');
    }

    if (course.storeId !== storeId) {
      throw new NotFoundException('Course not found');
    }

    if (!course.isActive) {
      throw new NotFoundException('Course not found (not active)');
    }

    const now = new Date();
    if (course.validStartAt && course.validStartAt > now) {
      throw new NotFoundException('Course not found (not started)');
    }
    if (course.validEndAt && course.validEndAt < now) {
      throw new NotFoundException('Course not found (ended)');
    }

    return {
      id: course.id,
      name: course.name,
      description: course.description,
      storeId: course.storeId,
      categoryId: course.categoryId,
      rank: course.rank,
      capacity: course.capacity,
      duration: course.duration,
      basePrice: course.basePrice,
      requirements: course.requirements ?? undefined,
      itemsToBring: course.itemsToBring ?? undefined,
      notes: course.notes ?? undefined,
      imageUrl: course.imageUrl ?? undefined,
      videoUrl: course.videoUrl ?? undefined,
      courseListImageUrl: course.courseListImageUrl ?? undefined,
      courseListDescription: course.courseListDescription ?? undefined,
      isActive: course.isActive,
      validStartAt: course.validStartAt,
      validEndAt: course.validEndAt,
      isCancellable: course.isCancellable,
      cancelHours: course.cancelHours,
      acceptStartDays: course.acceptStartDays,
      acceptHours: course.acceptHours,
      reservationFormFields: course.reservationFormFields as
        | Array<{
            label: string;
            type: string;
            required: boolean;
            options?: string;
          }>
        | null
        | undefined,
      bookingPageDescription: course.bookingPageDescription ?? undefined,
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
    };
  }
}
