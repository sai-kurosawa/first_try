import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
  Logger,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../infrastructure/auth/jwt-auth.guard';
import {
  OrganizationGuard,
  RequestWithOrganization,
} from '../../infrastructure/auth/organization.guard';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CourseResponseDto,
  GetCoursesQueryDto,
} from '../../application/course/dto/course.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';
import { CreateCourseUseCase } from '../../application/course/create-course.usecase';
import { UpdateCourseUseCase } from '../../application/course/update-course.usecase';
import { DeleteCourseUseCase } from '../../application/course/delete-course.usecase';
import { GetCourseUseCase } from '../../application/course/get-course.usecase';
import { GetCoursesUseCase } from '../../application/course/get-courses.usecase';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('courses')
@ApiBearerAuth()
@Controller(':organizationCode/manage/courses')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class CourseController {
  private readonly logger = new Logger(CourseController.name);

  constructor(
    private readonly createCourseUseCase: CreateCourseUseCase,
    private readonly updateCourseUseCase: UpdateCourseUseCase,
    private readonly deleteCourseUseCase: DeleteCourseUseCase,
    private readonly getCourseUseCase: GetCourseUseCase,
    private readonly getCoursesUseCase: GetCoursesUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new course' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({
    status: 201,
    description: 'The course has been successfully created.',
    type: CourseResponseDto,
  })
  async create(
    @Req() req: RequestWithOrganization,
    @Body() createCourseDto: CreateCourseDto,
  ): Promise<CourseResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/courses - name: ${createCourseDto.name}, categoryId: ${createCourseDto.categoryId}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createCourseUseCase.execute(createCourseDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/courses - Success - courseId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/courses - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(CourseResponseDto)
  async findAll(
    @Query() query: GetCoursesQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<CourseResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, name, storeId, isActive, q, sort, order } = query;
    const skip = (page - 1) * limit;
    this.logger.log(
      `[GET] /${req.organization.code}/manage/courses - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ name, storeId, isActive, q })}`,
    );

    try {
      const { items, total } = await this.getCoursesUseCase.execute(req.user, {
        skip,
        take: limit,
        filter: { name, storeId, isActive, q },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/courses - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/courses - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a course by id' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Course ID' })
  @ApiResponse({ status: 200, description: 'Return the course.', type: CourseResponseDto })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  async findOne(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
  ): Promise<CourseResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/courses/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getCourseUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/courses/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/courses/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a course' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Course ID' })
  @ApiResponse({
    status: 200,
    description: 'The course has been successfully updated.',
    type: CourseResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/courses/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateCourseUseCase.execute(id, updateCourseDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/courses/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/courses/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a course' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Course ID' })
  @ApiResponse({ status: 200, description: 'The course has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Course not found.' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string): Promise<void> {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/courses/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteCourseUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/courses/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/courses/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
