import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  Req,
  Query,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../infrastructure/auth/jwt-auth.guard';
import {
  OrganizationGuard,
  RequestWithOrganization,
} from '../../infrastructure/auth/organization.guard';
import { CreateReservationUseCase } from '../../application/reservation/create-reservation.usecase';
import { UpdateReservationUseCase } from '../../application/reservation/update-reservation.usecase';
import { UpdateReservationStatusUseCase } from '../../application/reservation/update-reservation-status.usecase';
import { DeleteReservationUseCase } from '../../application/reservation/delete-reservation.usecase';
import { GetReservationUseCase } from '../../application/reservation/get-reservation.usecase';
import { GetReservationsUseCase } from '../../application/reservation/get-reservations.usecase';
import { SendReservationEmailUseCase } from '../../application/reservation/send-reservation-email.usecase';
import { GetMailTemplatePreviewUseCase } from '../../application/reservation/get-mail-template-preview.usecase';
import { UpdateCustomerStatusUseCase } from '../../application/customer/update-customer-status.usecase';
import {
  CreateReservationDto,
  UpdateReservationDto,
  ReservationResponseDto,
  GetReservationsQueryDto,
} from '../../application/reservation/dto/reservation.dto';
import { UpdateReservationStatusDto } from '../../application/reservation/dto/update-reservation-status.dto';
import { UpdateCustomerStatusDto } from '../../application/customer/dto/update-customer-status.dto';
import { SendReservationEmailDto } from '../../application/reservation/dto/reservation-email.dto';
import { MailTemplatePreviewResponseDto } from '../../application/reservation/dto/mail-template-preview.dto';
import { CreateReservationMemoUseCase } from '../../application/reservation-memo/create-reservation-memo.usecase';
import { GetReservationMemosUseCase } from '../../application/reservation-memo/get-reservation-memos.usecase';
import { UpdateReservationMemoUseCase } from '../../application/reservation-memo/update-reservation-memo.usecase';
import { DeleteReservationMemoUseCase } from '../../application/reservation-memo/delete-reservation-memo.usecase';
import {
  CreateReservationMemoDto,
  UpdateReservationMemoDto,
  ReservationMemoResponseDto,
} from '../../application/reservation-memo/dto/reservation-memo.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/reservations')
export class ReservationController {
  private readonly logger = new Logger(ReservationController.name);

  constructor(
    private readonly createReservationUseCase: CreateReservationUseCase,
    private readonly updateReservationUseCase: UpdateReservationUseCase,
    private readonly updateReservationStatusUseCase: UpdateReservationStatusUseCase,
    private readonly deleteReservationUseCase: DeleteReservationUseCase,
    private readonly getReservationUseCase: GetReservationUseCase,
    private readonly getReservationsUseCase: GetReservationsUseCase,
    private readonly sendReservationEmailUseCase: SendReservationEmailUseCase,
    private readonly createReservationMemoUseCase: CreateReservationMemoUseCase,
    private readonly getReservationMemosUseCase: GetReservationMemosUseCase,
    private readonly updateReservationMemoUseCase: UpdateReservationMemoUseCase,
    private readonly deleteReservationMemoUseCase: DeleteReservationMemoUseCase,
    private readonly getMailTemplatePreviewUseCase: GetMailTemplatePreviewUseCase,
    private readonly updateCustomerStatusUseCase: UpdateCustomerStatusUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: ReservationResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateReservationDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/reservations - sessionId: ${dto.sessionId}, employeeId: ${req.user.employeeId}, organizationId: ${req.organization.id}`,
    );

    try {
      const result = await this.createReservationUseCase.execute(
        dto,
        req.organization.id,
        req.user.employeeId,
      );
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/reservations - Success - reservationId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/reservations - Failed - sessionId: ${dto.sessionId} (${duration}ms)`,
        error.stack,
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all reservations' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(ReservationResponseDto)
  async findAll(
    @Query() query: GetReservationsQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<ReservationResponseDto>> {
    const {
      page = 1,
      limit = 10,
      sessionId,
      status,
      customerStatus,
      customerId,
      courseId,
      storeId,
      sort,
      order,
      q,
      startTimeFrom,
      startTimeTo,
    } = query;
    const skip = (page - 1) * limit;

    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/reservations - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ sessionId, status, customerId, storeId, q })}`,
    );

    try {
      const { items, total } = await this.getReservationsUseCase.execute(req.user, {
        skip,
        take: limit,
        filter: {
          sessionId,
          status,
          customerStatus,
          customerId,
          courseId,
          storeId,
          q,
          startTimeFrom: startTimeFrom ? new Date(startTimeFrom) : undefined,
          startTimeTo: startTimeTo ? new Date(startTimeTo) : undefined,
        },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/reservations - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/reservations - Failed (${duration}ms)`,
        error.stack,
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a reservation by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200, type: ReservationResponseDto })
  async findOne(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/reservations/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getReservationUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/reservations/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/reservations/${id} - Failed (${duration}ms)`,
        error.stack,
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200, type: ReservationResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateReservationDto,
  ) {
    return this.updateReservationUseCase.execute(id, dto, req.user);
  }

  @Put(':id/status')
  @ApiOperation({ summary: 'Update reservation status' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200, type: ReservationResponseDto })
  async updateStatus(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/reservations/${id}/status - status: ${dto.status}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateReservationStatusUseCase.execute(id, dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/reservations/${id}/status - Success - newStatus: ${result.status} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/reservations/${id}/status - Failed (${duration}ms)`,
        error.stack,
      );
      throw error;
    }
  }

  @Put(':id/customer-status')
  @ApiOperation({ summary: 'Update customer status for a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200 })
  async updateCustomerStatus(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateCustomerStatusDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/reservations/${id}/customer-status - status: ${dto.status}`,
    );

    try {
      // 予約から顧客IDを取得
      const reservation = await this.getReservationUseCase.execute(id, req.user);
      const result = await this.updateCustomerStatusUseCase.execute(
        reservation.customerId,
        dto,
        req.user,
      );
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/reservations/${id}/customer-status - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/reservations/${id}/customer-status - Failed (${duration}ms)`,
        error.stack,
      );
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 204, description: 'Reservation deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    return this.deleteReservationUseCase.execute(id, req.user);
  }

  @Post(':id/send-email')
  @ApiOperation({ summary: 'Send an email to the customer' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200, description: 'Email sent successfully' })
  async sendEmail(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: Omit<SendReservationEmailDto, 'reservationId'>,
  ) {
    return this.sendReservationEmailUseCase.execute(
      {
        ...dto,
        reservationId: id,
      },
      req.user,
    );
  }

  @Post(':id/memos')
  @ApiOperation({ summary: 'Create a memo for a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 201, type: ReservationMemoResponseDto })
  async createMemo(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: CreateReservationMemoDto,
  ) {
    return this.createReservationMemoUseCase.execute({ ...dto, reservationId: id }, req.user);
  }

  @Get(':id/memos')
  @ApiOperation({ summary: 'Get all memos for a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiResponse({ status: 200, type: [ReservationMemoResponseDto] })
  async getMemos(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    return this.getReservationMemosUseCase.execute(id, req.user);
  }

  @Put(':id/memos/:memoId')
  @ApiOperation({ summary: 'Update a reservation memo' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiParam({ name: 'memoId', description: 'Memo ID' })
  @ApiResponse({ status: 200, type: ReservationMemoResponseDto })
  async updateMemo(
    @Req() req: RequestWithOrganization,
    @Param('memoId') memoId: string,
    @Body() dto: UpdateReservationMemoDto,
  ) {
    return this.updateReservationMemoUseCase.execute(memoId, dto, req.user);
  }

  @Delete(':id/memos/:memoId')
  @ApiOperation({ summary: 'Delete a reservation memo' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiParam({ name: 'memoId', description: 'Memo ID' })
  @ApiResponse({ status: 204, description: 'Memo deleted successfully' })
  async deleteMemo(@Req() req: RequestWithOrganization, @Param('memoId') memoId: string) {
    return this.deleteReservationMemoUseCase.execute(memoId, req.user);
  }

  @Get(':id/mail-templates/:mailTemplateId/preview')
  @ApiOperation({ summary: 'Get rendered mail template preview for a reservation' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Reservation ID' })
  @ApiParam({ name: 'mailTemplateId', description: 'Mail Template ID' })
  @ApiResponse({ status: 200, type: MailTemplatePreviewResponseDto })
  async getMailTemplatePreview(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Param('mailTemplateId') mailTemplateId: string,
  ): Promise<MailTemplatePreviewResponseDto> {
    return this.getMailTemplatePreviewUseCase.execute(id, mailTemplateId, req.user);
  }
}
