import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UsePipes,
  ValidationPipe,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetPublicStoreUseCase } from '../../../application/general/get-public-stores.usecase';
import {
  GetPublicCoursesUseCase,
  GetPublicCourseUseCase,
} from '../../../application/general/get-public-courses.usecase';
import {
  GetPublicCategoriesUseCase,
  GetPublicCategoryUseCase,
} from '../../../application/general/get-public-categories.usecase';
import { GetPublicSessionsUseCase } from '../../../application/general/get-public-sessions.usecase';
import { GetPublicSessionUseCase } from '../../../application/general/get-public-session.usecase';
import { CreateReservationUseCase } from '../../../application/general/create-reservation.usecase';
import { CreateAccessLogUseCase } from '../../../application/general/create-access-log.usecase';
import { GetReservationByConfirmationCodeUseCase } from '../../../application/general/get-reservation-by-confirmation-code.usecase';
import { CancelReservationUseCase } from '../../../application/general/cancel-reservation.usecase';
import { GetPublicHolidaysUseCase } from '../../../application/general/get-public-holidays.usecase';
import {
  GetSessionsQueryDto,
  CreateReservationDto,
  CreateAccessLogDto,
  GetReservationQueryDto,
  CancelReservationDto,
  PublicStoreResponseDto,
  PublicCourseResponseDto,
  PublicCategoryResponseDto,
  PublicSessionResponseDto,
  PublicReservationResponseDto,
  PublicHolidayResponseDto,
} from '../../../application/general/dto/general.dto';

@ApiTags('general')
@Controller(':organizationCode/general/:storeCode')
export class GeneralController {
  private readonly logger = new Logger(GeneralController.name);

  constructor(
    private readonly getPublicStoreUseCase: GetPublicStoreUseCase,
    private readonly getPublicCoursesUseCase: GetPublicCoursesUseCase,
    private readonly getPublicCourseUseCase: GetPublicCourseUseCase,
    private readonly getPublicCategoriesUseCase: GetPublicCategoriesUseCase,
    private readonly getPublicCategoryUseCase: GetPublicCategoryUseCase,
    private readonly getPublicSessionsUseCase: GetPublicSessionsUseCase,
    private readonly getPublicSessionUseCase: GetPublicSessionUseCase,
    private readonly createReservationUseCase: CreateReservationUseCase,
    private readonly createAccessLogUseCase: CreateAccessLogUseCase,
    private readonly getReservationByConfirmationCodeUseCase: GetReservationByConfirmationCodeUseCase,
    private readonly cancelReservationUseCase: CancelReservationUseCase,
    private readonly getPublicHolidaysUseCase: GetPublicHolidaysUseCase,
  ) {}

  @Get('stores/:id')
  @ApiOperation({ summary: 'Get a public store by ID' })
  @ApiResponse({ status: 200, type: PublicStoreResponseDto })
  async getStore(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
  ): Promise<PublicStoreResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${organizationCode}/general/${storeCode}/stores/${id} - organizationCode: ${organizationCode}, storeCode: ${storeCode}`,
    );

    try {
      const result = await this.getPublicStoreUseCase.execute(id, organizationCode, storeCode);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${organizationCode}/general/${storeCode}/stores/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${organizationCode}/general/${storeCode}/stores/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get('courses')
  @ApiOperation({ summary: 'Get all public courses' })
  @ApiResponse({ status: 200, type: [PublicCourseResponseDto] })
  async getCourses(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
  ): Promise<PublicCourseResponseDto[]> {
    return this.getPublicCoursesUseCase.execute(organizationCode, storeCode);
  }

  @Get('courses/:id')
  @ApiOperation({ summary: 'Get a public course by ID' })
  @ApiResponse({ status: 200, type: PublicCourseResponseDto })
  async getCourse(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
  ): Promise<PublicCourseResponseDto> {
    return this.getPublicCourseUseCase.execute(id, organizationCode, storeCode);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all public categories' })
  @ApiResponse({ status: 200, type: [PublicCategoryResponseDto] })
  async getCategories(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
  ): Promise<PublicCategoryResponseDto[]> {
    return this.getPublicCategoriesUseCase.execute(organizationCode, storeCode);
  }

  @Get('categories/:id')
  @ApiOperation({ summary: 'Get a public category by ID' })
  @ApiResponse({ status: 200, type: PublicCategoryResponseDto })
  async getCategory(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
  ): Promise<PublicCategoryResponseDto> {
    return this.getPublicCategoryUseCase.execute(id, organizationCode, storeCode);
  }

  @Get('holidays')
  @ApiOperation({ summary: 'Get all public holidays' })
  @ApiResponse({ status: 200, type: [PublicHolidayResponseDto] })
  async getHolidays(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
  ): Promise<PublicHolidayResponseDto[]> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${organizationCode}/general/${storeCode}/holidays - organizationCode: ${organizationCode}, storeCode: ${storeCode}`,
    );

    try {
      const result = await this.getPublicHolidaysUseCase.execute(organizationCode, storeCode);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${organizationCode}/general/${storeCode}/holidays - Success - count: ${result.length} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${organizationCode}/general/${storeCode}/holidays - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get public sessions with filters' })
  @ApiResponse({ status: 200, type: [PublicSessionResponseDto] })
  async getSessions(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Query() query: GetSessionsQueryDto,
  ): Promise<PublicSessionResponseDto[]> {
    return this.getPublicSessionsUseCase.execute(organizationCode, storeCode, query);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: 'Get a public session by ID' })
  @ApiResponse({ status: 200, type: PublicSessionResponseDto })
  async getSession(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
  ): Promise<PublicSessionResponseDto> {
    return this.getPublicSessionUseCase.execute(id, organizationCode, storeCode);
  }

  @Post('reservations')
  @ApiOperation({ summary: 'Create a reservation' })
  @ApiResponse({ status: 201, description: 'Reservation created' })
  async createReservation(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Body() dto: CreateReservationDto,
  ): Promise<{ reservationId: string; confirmationCode: string }> {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${organizationCode}/general/${storeCode}/reservations - sessionId: ${dto.sessionId}, organizationCode: ${organizationCode}, storeCode: ${storeCode}`,
    );

    try {
      const result = await this.createReservationUseCase.execute(organizationCode, storeCode, dto);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${organizationCode}/general/${storeCode}/reservations - Success - reservationId: ${result.reservationId} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${organizationCode}/general/${storeCode}/reservations - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Post('access-logs')
  @ApiOperation({ summary: 'Create an access log' })
  @ApiResponse({ status: 201, description: 'Access log created' })
  async createAccessLog(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Body() dto: CreateAccessLogDto,
  ): Promise<void> {
    await this.createAccessLogUseCase.execute(dto, organizationCode, storeCode);
  }

  @Get('reservations/:id')
  @ApiOperation({ summary: 'Get a reservation by ID with confirmation code' })
  @ApiResponse({ status: 200, type: PublicReservationResponseDto })
  @UsePipes(new ValidationPipe({ transform: true }))
  async getReservation(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
    @Query() query: GetReservationQueryDto,
  ): Promise<PublicReservationResponseDto> {
    return this.getReservationByConfirmationCodeUseCase.execute(
      id,
      query.confirmationCode,
      organizationCode,
      storeCode,
    );
  }

  @Post('reservations/:id/cancel')
  @ApiOperation({ summary: 'Cancel a reservation with confirmation code' })
  @ApiResponse({ status: 200, type: PublicReservationResponseDto })
  @UsePipes(new ValidationPipe({ transform: true }))
  async cancelReservation(
    @Param('organizationCode') organizationCode: string,
    @Param('storeCode') storeCode: string,
    @Param('id') id: string,
    @Body() dto: CancelReservationDto,
  ): Promise<PublicReservationResponseDto> {
    return this.cancelReservationUseCase.execute(
      id,
      dto.confirmationCode,
      organizationCode,
      storeCode,
    );
  }
}
