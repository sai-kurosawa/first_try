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
import { CreateScheduleUseCase } from '../../application/schedule/create-schedule.usecase';
import { UpdateScheduleUseCase } from '../../application/schedule/update-schedule.usecase';
import { DeleteScheduleUseCase } from '../../application/schedule/delete-schedule.usecase';
import { GetScheduleUseCase } from '../../application/schedule/get-schedule.usecase';
import { GetSchedulesUseCase } from '../../application/schedule/get-schedules.usecase';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  ScheduleResponseDto,
  GetSchedulesQueryDto,
} from '../../application/schedule/dto/schedule.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('schedules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/schedules')
export class ScheduleController {
  private readonly logger = new Logger(ScheduleController.name);

  constructor(
    private readonly createScheduleUseCase: CreateScheduleUseCase,
    private readonly updateScheduleUseCase: UpdateScheduleUseCase,
    private readonly deleteScheduleUseCase: DeleteScheduleUseCase,
    private readonly getScheduleUseCase: GetScheduleUseCase,
    private readonly getSchedulesUseCase: GetSchedulesUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new schedule' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: ScheduleResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateScheduleDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/schedules - courseId: ${dto.courseId}, startTime: ${dto.startTime}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createScheduleUseCase.execute(dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/schedules - Success - scheduleId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/schedules - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all schedules' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(ScheduleResponseDto)
  async findAll(
    @Query() query: GetSchedulesQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<ScheduleResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, courseId, storeId, isActive, q, sort, order } = query;
    const skip = (page - 1) * limit;
    this.logger.log(
      `[GET] /${req.organization.code}/manage/schedules - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ courseId, storeId, isActive, q })}`,
    );

    try {
      const { items, total } = await this.getSchedulesUseCase.execute(req.user, {
        skip,
        take: limit,
        filter: { courseId, storeId, isActive, q },
        orderBy: sort ? { [sort]: order || 'asc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/schedules - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/schedules - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a schedule by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({ status: 200, type: ScheduleResponseDto })
  async findOne(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/schedules/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getScheduleUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/schedules/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/schedules/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a schedule' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({ status: 200, type: ScheduleResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateScheduleDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/schedules/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateScheduleUseCase.execute(id, dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/schedules/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/schedules/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a schedule' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Schedule ID' })
  @ApiResponse({ status: 204, description: 'Schedule deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/schedules/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteScheduleUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/schedules/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/schedules/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
