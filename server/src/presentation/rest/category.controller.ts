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
import { CreateCategoryUseCase } from '@application/category/create-category.usecase';
import { GetCategoriesUseCase } from '@application/category/get-categories.usecase';
import { GetCategoryUseCase } from '@application/category/get-category.usecase';
import { UpdateCategoryUseCase } from '@application/category/update-category.usecase';
import { DeleteCategoryUseCase } from '@application/category/delete-category.usecase';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryResponseDto,
  GetCategoriesQueryDto,
} from '@application/category/dto/category.dto';
import { PaginatedResponseDto, ApiPaginatedResponse } from '@application/common/dto/pagination.dto';
import { Category } from '@domain/category/category.entity';

@ApiTags('categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/categories')
export class CategoryController {
  private readonly logger = new Logger(CategoryController.name);

  constructor(
    private readonly createCategoryUseCase: CreateCategoryUseCase,
    private readonly getCategoriesUseCase: GetCategoriesUseCase,
    private readonly getCategoryUseCase: GetCategoryUseCase,
    private readonly updateCategoryUseCase: UpdateCategoryUseCase,
    private readonly deleteCategoryUseCase: DeleteCategoryUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({
    status: 201,
    description: 'Category created successfully',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<CategoryResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/categories - name: ${createCategoryDto.name}, storeId: ${createCategoryDto.storeId}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const category = await this.createCategoryUseCase.execute(createCategoryDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/categories - Success - categoryId: ${category.id} (${duration}ms)`,
      );
      return this.toResponse(category);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/categories - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(CategoryResponseDto)
  async findAll(
    @Query() query: GetCategoriesQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<CategoryResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, q, sort, order, name, storeId } = query;
    const skip = (page - 1) * limit;
    this.logger.log(
      `[GET] /${req.organization.code}/manage/categories - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ name, q, storeId })}`,
    );

    try {
      const { items, total } = await this.getCategoriesUseCase.execute(req.user, {
        skip,
        take: limit,
        filter: { name, q, storeId },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/categories - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return {
        items: items.map((category) => this.toResponse(category)),
        total,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/categories - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a category by id' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiResponse({ status: 200, description: 'Category found', type: CategoryResponseDto })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findOne(
    @Param('id') id: string,
    @Req() req: RequestWithOrganization,
  ): Promise<CategoryResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/categories/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const category = await this.getCategoryUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/categories/${id} - Success (${duration}ms)`,
      );
      return this.toResponse(category);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/categories/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a category' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiResponse({
    status: 200,
    description: 'Category updated successfully',
    type: CategoryResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<CategoryResponseDto> {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/categories/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const category = await this.updateCategoryUseCase.execute(id, updateCategoryDto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/categories/${id} - Success (${duration}ms)`,
      );
      return this.toResponse(category);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/categories/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a category' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Category ID' })
  @ApiResponse({ status: 204, description: 'Category deleted successfully' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async remove(@Param('id') id: string, @Req() req: RequestWithOrganization): Promise<void> {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/categories/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteCategoryUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/categories/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/categories/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  private toResponse(category: Category): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      storeId: category.storeId,
      rank: category.rank,
      validStartAt: category.validStartAt,
      validEndAt: category.validEndAt,
      isActive: category.isActive,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
