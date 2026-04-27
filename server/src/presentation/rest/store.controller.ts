import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  Req,
  Query,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../infrastructure/auth/jwt-auth.guard';
import {
  OrganizationGuard,
  RequestWithOrganization,
} from '../../infrastructure/auth/organization.guard';
import { OwnerGuard } from '../../infrastructure/auth/owner.guard';
import { CreateStoreUseCase } from '../../application/store/create-store.usecase';
import { UpdateStoreUseCase } from '../../application/store/update-store.usecase';
import { UpdateStoreInfoUseCase } from '../../application/store/update-store-info.usecase';
import { DeleteStoreUseCase } from '../../application/store/delete-store.usecase';
import { GetStoreUseCase } from '../../application/store/get-store.usecase';
import { GetStoresUseCase } from '../../application/store/get-stores.usecase';
import {
  CreateStoreDto,
  UpdateStoreDto,
  UpdateStoreInfoDto,
  StoreResponseDto,
  GetStoresQueryDto,
} from '../../application/store/dto/store.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('stores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/stores')
export class StoreController {
  private readonly logger = new Logger(StoreController.name);

  constructor(
    private readonly createStoreUseCase: CreateStoreUseCase,
    private readonly updateStoreUseCase: UpdateStoreUseCase,
    private readonly updateStoreInfoUseCase: UpdateStoreInfoUseCase,
    private readonly deleteStoreUseCase: DeleteStoreUseCase,
    private readonly getStoreUseCase: GetStoreUseCase,
    private readonly getStoresUseCase: GetStoresUseCase,
  ) {}

  @Post()
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Create a new store' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: StoreResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateStoreDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/stores - name: ${dto.name}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createStoreUseCase.execute(dto, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/stores - Success - storeId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/stores - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all stores' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(StoreResponseDto)
  async findAll(
    @Query() query: GetStoresQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<StoreResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, name, q, sort, order } = query;
    const skip = (page - 1) * limit;

    this.logger.log(
      `[GET] /${req.organization.code}/manage/stores - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ name, q })}`,
    );

    try {
      const { items, total } = await this.getStoresUseCase.execute(req.organization.id, {
        skip,
        take: limit,
        filter: { name, q },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/stores - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/stores - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a store by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiResponse({ status: 200, type: StoreResponseDto })
  async findOne(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/stores/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getStoreUseCase.execute(id, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/stores/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/stores/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id/info')
  @ApiOperation({ summary: 'Update store info (for non-owners, excludes code and isActive)' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiResponse({ status: 200, type: StoreResponseDto })
  async updateInfo(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateStoreInfoDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/stores/${id}/info - employeeId: ${req.user.employeeId}`,
    );

    // オーナー以外は所属店舗のみ編集可能
    if (!req.user.isOwner) {
      const storeIds = req.user.storeIds ?? [];
      if (storeIds.length === 0 || !storeIds.includes(id)) {
        throw new ForbiddenException('You do not have access to edit this store');
      }
    }

    try {
      const result = await this.updateStoreInfoUseCase.execute(id, dto, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/stores/${id}/info - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/stores/${id}/info - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Update a store' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiResponse({ status: 200, type: StoreResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateStoreDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/stores/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateStoreUseCase.execute(id, dto, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/stores/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/stores/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Delete a store' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Store ID' })
  @ApiResponse({ status: 204, description: 'Store deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/stores/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteStoreUseCase.execute(id, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/stores/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/stores/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
