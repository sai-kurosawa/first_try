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
import { OwnerGuard } from '../../infrastructure/auth/owner.guard';
import { CreateEmployeeUseCase } from '../../application/employee/create-employee.usecase';
import { UpdateEmployeeUseCase } from '../../application/employee/update-employee.usecase';
import { UpdateMyAccountUseCase } from '../../application/employee/update-my-account.usecase';
import { DeleteEmployeeUseCase } from '../../application/employee/delete-employee.usecase';
import { GetEmployeeUseCase } from '../../application/employee/get-employee.usecase';
import { GetEmployeesUseCase } from '../../application/employee/get-employees.usecase';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmployeeResponseDto,
  GetEmployeesQueryDto,
} from '../../application/employee/dto/employee.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('employees')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/employees')
export class EmployeeController {
  private readonly logger = new Logger(EmployeeController.name);

  constructor(
    private readonly createEmployeeUseCase: CreateEmployeeUseCase,
    private readonly updateEmployeeUseCase: UpdateEmployeeUseCase,
    private readonly updateMyAccountUseCase: UpdateMyAccountUseCase,
    private readonly deleteEmployeeUseCase: DeleteEmployeeUseCase,
    private readonly getEmployeeUseCase: GetEmployeeUseCase,
    private readonly getEmployeesUseCase: GetEmployeesUseCase,
  ) {}

  @Post()
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Create a new employee' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: EmployeeResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateEmployeeDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/employees - email: ${dto.email}, name: ${dto.name}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createEmployeeUseCase.execute(dto, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/employees - Success - employeeId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/employees - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all employees' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(EmployeeResponseDto)
  async findAll(
    @Query() query: GetEmployeesQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<EmployeeResponseDto>> {
    const startTime = Date.now();
    const { page = 1, limit = 10, name, email, isActive, q, sort, order } = query;
    const skip = (page - 1) * limit;

    this.logger.log(
      `[GET] /${req.organization.code}/manage/employees - page: ${page}, limit: ${limit}, filters: ${JSON.stringify({ name, email, isActive, q })}`,
    );

    try {
      const { items, total } = await this.getEmployeesUseCase.execute(req.organization.id, {
        skip,
        take: limit,
        filter: { name, email, isActive, q },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/employees - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/employees - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put('account')
  @ApiOperation({ summary: 'Update my account information' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 200, type: EmployeeResponseDto })
  async updateMyAccount(@Req() req: RequestWithOrganization, @Body() dto: UpdateEmployeeDto) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/employees/account - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateMyAccountUseCase.execute(
        req.user.employeeId,
        dto,
        req.organization.id,
      );
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/employees/account - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/employees/account - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an employee by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, type: EmployeeResponseDto })
  async findOne(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/employees/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getEmployeeUseCase.execute(id, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/employees/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/employees/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Update an employee' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 200, type: EmployeeResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/employees/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateEmployeeUseCase.execute(id, dto, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/employees/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/employees/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @UseGuards(OwnerGuard)
  @ApiOperation({ summary: 'Delete an employee' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Employee ID' })
  @ApiResponse({ status: 204, description: 'Employee deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/employees/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteEmployeeUseCase.execute(id, req.organization.id);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/employees/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/employees/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
