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
import { CreateMailTemplateUseCase } from '../../application/mail-template/create-mail-template.usecase';
import { UpdateMailTemplateUseCase } from '../../application/mail-template/update-mail-template.usecase';
import { DeleteMailTemplateUseCase } from '../../application/mail-template/delete-mail-template.usecase';
import { GetMailTemplateUseCase } from '../../application/mail-template/get-mail-template.usecase';
import { GetMailTemplatesUseCase } from '../../application/mail-template/get-mail-templates.usecase';
import { SendTestMailUseCase } from '../../application/mail-template/send-test-mail.usecase';
import {
  CreateMailTemplateDto,
  UpdateMailTemplateDto,
  SendTestMailDto,
  MailTemplateResponseDto,
  GetMailTemplatesQueryDto,
} from '../../application/mail-template/dto/mail-template.dto';
import {
  PaginatedResponseDto,
  ApiPaginatedResponse,
} from '../../application/common/dto/pagination.dto';

@ApiTags('mail-templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, OrganizationGuard)
@Controller(':organizationCode/manage/mail-templates')
export class MailTemplateController {
  private readonly logger = new Logger(MailTemplateController.name);

  constructor(
    private readonly createMailTemplateUseCase: CreateMailTemplateUseCase,
    private readonly updateMailTemplateUseCase: UpdateMailTemplateUseCase,
    private readonly deleteMailTemplateUseCase: DeleteMailTemplateUseCase,
    private readonly getMailTemplateUseCase: GetMailTemplateUseCase,
    private readonly getMailTemplatesUseCase: GetMailTemplatesUseCase,
    private readonly sendTestMailUseCase: SendTestMailUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new mail template' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, type: MailTemplateResponseDto })
  async create(@Req() req: RequestWithOrganization, @Body() dto: CreateMailTemplateDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/mail-templates - name: ${dto.name}, storeId: ${dto.storeId}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.createMailTemplateUseCase.execute(dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/mail-templates - Success - templateId: ${result.id} (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/mail-templates - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get all mail templates' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiPaginatedResponse(MailTemplateResponseDto)
  async findAll(
    @Query() query: GetMailTemplatesQueryDto,
    @Req() req: RequestWithOrganization,
  ): Promise<PaginatedResponseDto<MailTemplateResponseDto>> {
    const { page = 1, limit = 10, name, q, sort, order, storeId } = query;
    const skip = (page - 1) * limit;

    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/mail-templates - page: ${page}, limit: ${limit}, storeId: ${storeId}, filters: ${JSON.stringify({ name, q })}`,
    );

    try {
      const { items, total } = await this.getMailTemplatesUseCase.execute(storeId, req.user, {
        skip,
        take: limit,
        filter: { name, q },
        orderBy: sort ? { [sort]: order || 'desc' } : undefined,
      });

      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/mail-templates - Success - total: ${total}, items: ${items.length} (${duration}ms)`,
      );
      return { items, total };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/mail-templates - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Post('test-send')
  @ApiOperation({ summary: 'Send a test email with dummy variables' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiResponse({ status: 201, description: 'Test email sent successfully' })
  async sendTestMail(@Req() req: RequestWithOrganization, @Body() dto: SendTestMailDto) {
    const startTime = Date.now();
    this.logger.log(
      `[POST] /${req.organization.code}/manage/mail-templates/test-send - to: ${dto.recipientEmail}, storeId: ${dto.storeId}`,
    );

    try {
      await this.sendTestMailUseCase.execute(dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/mail-templates/test-send - Success (${duration}ms)`,
      );
      return { message: 'Test email sent successfully' };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/mail-templates/test-send - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a mail template by ID' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Mail template ID' })
  @ApiResponse({ status: 200, type: MailTemplateResponseDto })
  async findOne(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Query('storeId') storeId: string,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[GET] /${req.organization.code}/manage/mail-templates/${id} - storeId: ${storeId}, employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.getMailTemplateUseCase.execute(id, storeId, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[GET] /${req.organization.code}/manage/mail-templates/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[GET] /${req.organization.code}/manage/mail-templates/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a mail template' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Mail template ID' })
  @ApiResponse({ status: 200, type: MailTemplateResponseDto })
  async update(
    @Req() req: RequestWithOrganization,
    @Param('id') id: string,
    @Body() dto: UpdateMailTemplateDto,
  ) {
    const startTime = Date.now();
    this.logger.log(
      `[PUT] /${req.organization.code}/manage/mail-templates/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      const result = await this.updateMailTemplateUseCase.execute(id, dto, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[PUT] /${req.organization.code}/manage/mail-templates/${id} - Success (${duration}ms)`,
      );
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[PUT] /${req.organization.code}/manage/mail-templates/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a mail template' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'id', description: 'Mail template ID' })
  @ApiResponse({ status: 204, description: 'Mail template deleted successfully' })
  async remove(@Req() req: RequestWithOrganization, @Param('id') id: string) {
    const startTime = Date.now();
    this.logger.log(
      `[DELETE] /${req.organization.code}/manage/mail-templates/${id} - employeeId: ${req.user.employeeId}`,
    );

    try {
      await this.deleteMailTemplateUseCase.execute(id, req.user);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[DELETE] /${req.organization.code}/manage/mail-templates/${id} - Success (${duration}ms)`,
      );
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[DELETE] /${req.organization.code}/manage/mail-templates/${id} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }
}
