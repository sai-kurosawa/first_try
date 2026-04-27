import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Query,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@infrastructure/auth/jwt-auth.guard';
import {
  OrganizationGuard,
  RequestWithOrganization,
} from '@infrastructure/auth/organization.guard';
import { CreateHolidayUseCase } from '@application/holiday/create-holiday.usecase';
import { GetHolidaysUseCase } from '@application/holiday/get-holidays.usecase';
import { GetHolidayUseCase } from '@application/holiday/get-holiday.usecase';
import { UpdateHolidayUseCase } from '@application/holiday/update-holiday.usecase';
import { DeleteHolidayUseCase } from '@application/holiday/delete-holiday.usecase';
import {
  CreateHolidayDto,
  UpdateHolidayDto,
  HolidayResponseDto,
  GetHolidaysQueryDto,
} from '@application/holiday/dto/holiday.dto';
import { PaginatedResponseDto, ApiPaginatedResponse } from '@application/common/dto/pagination.dto';
import { Holiday } from '@domain/holiday/holiday.entity';

@ApiTags('holidays')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/holidays')
export class HolidayController {
  private readonly logger = new Logger(HolidayController.name);

  constructor(
    private readonly createHolidayUseCase: CreateHolidayUseCase,
    private readonly getHolidaysUseCase: GetHolidaysUseCase,
    private readonly getHolidayUseCase: GetHolidayUseCase,
    private readonly updateHolidayUseCase: UpdateHolidayUseCase,
    private readonly deleteHolidayUseCase: DeleteHolidayUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new holiday' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({
    status: 201,
    description: 'Holiday created successfully',
    type: HolidayResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createHolidayDto: CreateHolidayDto,
    @Req() req: RequestWithOrganization,
  ): Promise<HolidayResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/holidays - name: ${createHolidayDto.name}, date: ${createHolidayDto.date}, storeId: ${createHolidayDto.storeId}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const holiday = await this.createHolidayUseCase.execute(createHolidayDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/holidays - Success - holidayId: ${holiday.id} (${duration}ms)`,
      );
      return this.toResponse(holiday);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/holidays - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all holidays' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(HolidayResponseDto)
  async findAll(
    @Query() query: GetHolidaysQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<HolidayResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, q, sort, order, name, storeId, startDate, endDate } = query;
    const skip = (page - 1) * limit;
    this.logger.log(
      `[GET] /${req.organization.code}/manage/holidays - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ name, q, storeId, startDate, endDate })}`,
    );

    try {
      const filter: any = {};
      if (name) filter.name = name;
      if (q) filter.q = q;
      if (storeId) filter.storeId = storeId;
      if (startDate) filter.startDate = new Date(startDate);
      if (endDate) filter.endDate = new Date(endDate);

      const { items, total } = await this.getHolidaysUseCase.execute(req.user, {
        skip,
        take: limit,
        filter,
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/holidays - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return {
        items: items.map((holiday) => this.toResponse(holiday)),
        total,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/holidays - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a holiday by id' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({ status: 200, description: 'Holiday found', type: HolidayResponseDto })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async findOne(
    @Param('id') id: string,
    @Req() req: RequestWithOrganization,
  ): Promise<HolidayResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/holidays/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const holiday = await this.getHolidayUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/holidays/${id} - Success (${duration}ms)`,
      );
      return this.toResponse(holiday);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/holidays/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a holiday' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({
    status: 200,
    description: 'Holiday updated successfully',
    type: HolidayResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async update(
    @Param('id') id: string,
    @Body() updateHolidayDto: UpdateHolidayDto,
    @Req() req: RequestWithOrganization,
  ): Promise<HolidayResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/holidays/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const holiday = await this.updateHolidayUseCase.execute(id, updateHolidayDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/holidays/${id} - Success (${duration}ms)`,
      );
      return this.toResponse(holiday);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/holidays/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a holiday' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({ status: 204, description: 'Holiday deleted successfully' })
  @ApiResponse({ status: 404, description: 'Holiday not found' })
  async remove(@Param('id') id: string, @Req() req: RequestWithOrganization): Promise<void> {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/holidays/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteHolidayUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/holidays/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/holidays/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toResponse(holiday: Holiday): HolidayResponseDto {
    return {
      id: holiday.id,
      name: holiday.name,
      date: holiday.date,
      storeId: holiday.storeId,
      createdAt: holiday.createdAt,
      updatedAt: holiday.updatedAt,
    };
  }
}
