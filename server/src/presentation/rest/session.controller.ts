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
import { CreateSessionUseCase } from '../../application/session/create-session.usecase';
import { UpdateSessionUseCase } from '../../application/session/update-session.usecase';
import { DeleteSessionUseCase } from '../../application/session/delete-session.usecase';
import { GetSessionUseCase } from '../../application/session/get-session.usecase';
import { GetSessionsUseCase } from '../../application/session/get-sessions.usecase';
import {
  CreateSessionDto,
  UpdateSessionDto,
  SessionResponseDto,
  GetSessionsQueryDto,
} from '../../application/session/dto/session.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('sessions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/sessions')
export class SessionController {
  private readonly logger = new Logger(SessionController.name);

  constructor(
    private readonly createSessionUseCase: CreateSessionUseCase,
    private readonly updateSessionUseCase: UpdateSessionUseCase,
    private readonly deleteSessionUseCase: DeleteSessionUseCase,
    private readonly getSessionUseCase: GetSessionUseCase,
    private readonly getSessionsUseCase: GetSessionsUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new session' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: SessionResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateSessionDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/sessions - scheduleId: ${dto.scheduleId}, startAt: ${dto.startAt}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createSessionUseCase.execute(dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/sessions - Success - sessionId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/sessions - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all sessions' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(SessionResponseDto)
  async findAll(
    @Query() query: GetSessionsQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<SessionResponseDto>> {
    const {
      page = 1,
      limit = 10,
      scheduleId,
      courseId,
      storeId,
      q,
      startTimeFrom,
      startTimeTo,
      sort,
      order,
    } = query;
    const skip = (page - 1) * limit;

    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/sessions - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ scheduleId, courseId, storeId, q, startTimeFrom, startTimeTo })}`,
    );

    try {
      const { items, total } = await this.getSessionsUseCase.execute(req.user, {
        skip,
        take: limit,
        filter: {
          scheduleId,
          courseId,
          storeId,
          q,
          startTimeFrom: startTimeFrom ? new Date(startTimeFrom) : undefined,
          startTimeTo: startTimeTo ? new Date(startTimeTo) : undefined,
        },
        orderBy: sort ? { [sort]: order || 'asc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/sessions - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/sessions - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a session by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, type: SessionResponseDto })
  async findOne(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/sessions/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getSessionUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/sessions/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/sessions/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a session' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, type: SessionResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateSessionDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/sessions/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateSessionUseCase.execute(id, dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/sessions/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/sessions/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a session' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 204, description: 'Session deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/sessions/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteSessionUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/sessions/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/sessions/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
