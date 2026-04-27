import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Res,
  HttpStatus,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { FastifyReply } from 'fastify';
import { BasicAuthGuard } from '../../infrastructure/auth/basic-auth.guard';
import { GetOrganizationsUseCase } from '../../application/organization/get-organizations.usecase';
import { GetOrganizationUseCase } from '../../application/organization/get-organization.usecase';
import { CreateOrganizationUseCase } from '../../application/organization/create-organization.usecase';
import { UpdateOrganizationUseCase } from '../../application/organization/update-organization.usecase';
import { DeleteOrganizationUseCase } from '../../application/organization/delete-organization.usecase';
import {
  CreateOrganizationDto,
  UpdateOrganizationDto,
} from '../../application/organization/dto/organization.dto';
import { GetEmployeesUseCase } from '../../application/employee/get-employees.usecase';
import { GetEmployeeUseCase } from '../../application/employee/get-employee.usecase';
import { CreateEmployeeUseCase } from '../../application/employee/create-employee.usecase';
import { UpdateEmployeeUseCase } from '../../application/employee/update-employee.usecase';
import { DeleteEmployeeUseCase } from '../../application/employee/delete-employee.usecase';
import { CreateEmployeeDto, UpdateEmployeeDto } from '../../application/employee/dto/employee.dto';
import { GetStoresUseCase } from '../../application/store/get-stores.usecase';
import { AppConfig } from '../../config/app.config';

@Controller(AppConfig.admin.path)
@UseGuards(BasicAuthGuard)
@ApiExcludeController()
export class AdminController {
  private readonly logger = new Logger(AdminController.name);
  private readonly adminPath = `${AppConfig.admin.basePath}/${AppConfig.admin.path}`;

  constructor(
    private readonly getOrganizationsUseCase: GetOrganizationsUseCase,
    private readonly getOrganizationUseCase: GetOrganizationUseCase,
    private readonly createOrganizationUseCase: CreateOrganizationUseCase,
    private readonly updateOrganizationUseCase: UpdateOrganizationUseCase,
    private readonly deleteOrganizationUseCase: DeleteOrganizationUseCase,
    private readonly getEmployeesUseCase: GetEmployeesUseCase,
    private readonly getEmployeeUseCase: GetEmployeeUseCase,
    private readonly createEmployeeUseCase: CreateEmployeeUseCase,
    private readonly updateEmployeeUseCase: UpdateEmployeeUseCase,
    private readonly deleteEmployeeUseCase: DeleteEmployeeUseCase,
    private readonly getStoresUseCase: GetStoresUseCase,
  ) {}

  @Get('organizations')
  async listOrganizations(@Res() res: FastifyReply, @Query('page') page?: string) {
    try {
      const pageNum = page ? parseInt(page, 10) : 1;
      const pageSize = 20;
      const skip = (pageNum - 1) * pageSize;

      const result = await this.getOrganizationsUseCase.execute({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      });

      const totalPages = Math.ceil(result.total / pageSize);

      const html = this.renderOrganizationsList(result.items, {
        currentPage: pageNum,
        totalPages,
        total: result.total,
      });

      res.type('text/html; charset=utf-8');
      res.status(HttpStatus.OK).send(html);
    } catch (error) {
      this.logger.error('Failed to list organizations', error);
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .send(this.renderError('組織一覧の取得に失敗しました'));
    }
  }

  @Get('organizations/:id')
  async getOrganization(@Res() res: FastifyReply, @Param('id') id: string) {
    try {
      const organization = await this.getOrganizationUseCase.execute(id);
      const html = this.renderOrganizationDetail(organization);
      res.type('text/html; charset=utf-8');
      res.status(HttpStatus.OK).send(html);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('組織が見つかりません'));
      } else {
        this.logger.error('Failed to get organization', error);
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .send(this.renderError('組織の取得に失敗しました'));
      }
    }
  }

  @Post('organizations')
  async createOrganization(@Res() res: FastifyReply, @Body() dto: any) {
    try {
      // フォームデータの変換（isActiveは文字列"true"として送られてくる可能性がある）
      const normalizedDto: CreateOrganizationDto = {
        ...dto,
        isActive: dto.isActive === 'true' || dto.isActive === true,
      };
      await this.createOrganizationUseCase.execute(normalizedDto);
      res.redirect(302, `${this.adminPath}/organizations`);
    } catch (error) {
      this.logger.error('Failed to create organization', error);
      res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織の作成に失敗しました'));
    }
  }

  @Post('organizations/:id')
  async updateOrganization(@Res() res: FastifyReply, @Param('id') id: string, @Body() dto: any) {
    try {
      // フォームデータの変換（isActiveは文字列"true"として送られてくる可能性がある）
      const normalizedDto: UpdateOrganizationDto = {
        ...dto,
        isActive:
          dto.isActive !== undefined ? dto.isActive === 'true' || dto.isActive === true : undefined,
      };
      await this.updateOrganizationUseCase.execute(id, normalizedDto);
      res.redirect(302, `${this.adminPath}/organizations/${id}`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('組織が見つかりません'));
      } else {
        this.logger.error('Failed to update organization', error);
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織の更新に失敗しました'));
      }
    }
  }

  private renderOrganizationsList(
    organizations: any[],
    pagination: { currentPage: number; totalPages: number; total: number },
  ): string {
    const rows = organizations
      .map(
        (org) => `
      <tr>
        <td><a href="${this.adminPath}/organizations/${org.id}">${this.escapeHtml(org.code)}</a></td>
        <td>${this.escapeHtml(org.name)}</td>
        <td>${org.isActive ? '<span style="color: green;">有効</span>' : '<span style="color: red;">無効</span>'}</td>
        <td>${org.email ? this.escapeHtml(org.email) : '-'}</td>
        <td>${org.createdAt ? new Date(org.createdAt).toLocaleString('ja-JP') : '-'}</td>
        <td><a href="${this.adminPath}/staff?organizationId=${org.id}" class="btn" style="padding: 5px 10px; font-size: 12px;">スタッフ管理</a></td>
      </tr>
    `,
      )
      .join('');

    const paginationHtml = this.renderPagination(pagination);

    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>組織管理 - First Try</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    .btn-danger {
      background-color: #dc3545;
    }
    .btn-danger:hover {
      background-color: #c82333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    th {
      background-color: #f8f9fa;
      font-weight: 600;
      color: #333;
    }
    tr:hover {
      background-color: #f8f9fa;
    }
    a {
      color: #007bff;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    .pagination {
      margin-top: 20px;
      text-align: center;
    }
    .pagination a, .pagination span {
      display: inline-block;
      padding: 8px 12px;
      margin: 0 4px;
      border: 1px solid #ddd;
      border-radius: 4px;
      text-decoration: none;
      color: #007bff;
    }
    .pagination .current {
      background-color: #007bff;
      color: white;
      border-color: #007bff;
    }
    .pagination a:hover {
      background-color: #f8f9fa;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>組織管理</h1>
    <div class="actions">
      <a href="${this.adminPath}/organizations/new" class="btn">新規組織作成</a>
    </div>
    <table>
      <thead>
        <tr>
          <th>コード</th>
          <th>名前</th>
          <th>状態</th>
          <th>メールアドレス</th>
          <th>作成日時</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        ${rows || '<tr><td colspan="6" style="text-align: center;">組織がありません</td></tr>'}
      </tbody>
    </table>
    ${paginationHtml}
  </div>
</body>
</html>
    `;
  }

  private renderOrganizationDetail(organization: any): string {
    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>組織詳細 - ${this.escapeHtml(organization.name)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
      margin-right: 10px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    .btn-danger {
      background-color: #dc3545;
    }
    .btn-danger:hover {
      background-color: #c82333;
    }
    form {
      margin-top: 20px;
    }
    .form-group {
      margin-bottom: 20px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      color: #333;
    }
    input[type="text"],
    input[type="email"],
    input[type="tel"],
    textarea {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    textarea {
      min-height: 100px;
      resize: vertical;
    }
    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
    .checkbox-group {
      display: flex;
      align-items: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>組織詳細</h1>
    <div class="actions">
      <a href="${this.adminPath}/organizations" class="btn">一覧に戻る</a>
      <a href="${this.adminPath}/staff?organizationId=${organization.id}" class="btn">スタッフ管理</a>
    </div>
    <form method="POST" action="${this.adminPath}/organizations/${organization.id}">
      <div class="form-group">
        <label for="code">コード *</label>
        <input type="text" id="code" name="code" value="${this.escapeHtml(organization.code)}" required>
      </div>
      <div class="form-group">
        <label for="name">名前 *</label>
        <input type="text" id="name" name="name" value="${this.escapeHtml(organization.name)}" required>
      </div>
      <div class="form-group">
        <label for="email">メールアドレス</label>
        <input type="email" id="email" name="email" value="${organization.email ? this.escapeHtml(organization.email) : ''}">
      </div>
      <div class="form-group">
        <label for="address">住所</label>
        <input type="text" id="address" name="address" value="${organization.address ? this.escapeHtml(organization.address) : ''}">
      </div>
      <div class="form-group">
        <label for="phone">電話番号</label>
        <input type="tel" id="phone" name="phone" value="${organization.phone ? this.escapeHtml(organization.phone) : ''}">
      </div>
      <div class="form-group">
        <label for="logo">ロゴURL</label>
        <input type="text" id="logo" name="logo" value="${organization.logo ? this.escapeHtml(organization.logo) : ''}">
      </div>
      <div class="form-group">
        <label for="siteName">サイト名</label>
        <input type="text" id="siteName" name="siteName" value="${organization.siteName ? this.escapeHtml(organization.siteName) : ''}">
      </div>
      <div class="form-group">
        <label for="description">説明</label>
        <textarea id="description" name="description">${organization.description ? this.escapeHtml(organization.description) : ''}</textarea>
      </div>
      <div class="form-group">
        <label for="imageUrl">画像URL</label>
        <input type="text" id="imageUrl" name="imageUrl" value="${organization.imageUrl ? this.escapeHtml(organization.imageUrl) : ''}">
      </div>
      <div class="form-group">
        <div class="checkbox-group">
          <input type="checkbox" id="isActive" name="isActive" value="true" ${organization.isActive ? 'checked' : ''}>
          <label for="isActive">有効</label>
        </div>
      </div>
      <button type="submit" class="btn">更新</button>
    </form>
  </div>
</body>
</html>
    `;
  }

  @Get('organizations/new')
  async newOrganization(@Res() res: FastifyReply) {
    const html = this.renderNewOrganizationForm();
    res.type('text/html; charset=utf-8');
    res.status(HttpStatus.OK).send(html);
  }

  private renderNewOrganizationForm(): string {
    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>新規組織作成 - First Try</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    form {
      margin-top: 20px;
    }
    .form-group {
      margin-bottom: 20px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      color: #333;
    }
    input[type="text"],
    input[type="email"],
    input[type="tel"],
    textarea {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    textarea {
      min-height: 100px;
      resize: vertical;
    }
    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
    .checkbox-group {
      display: flex;
      align-items: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>新規組織作成</h1>
    <div class="actions">
      <a href="${this.adminPath}/organizations" class="btn">一覧に戻る</a>
    </div>
    <form method="POST" action="${this.adminPath}/organizations">
      <div class="form-group">
        <label for="code">コード *</label>
        <input type="text" id="code" name="code" required>
      </div>
      <div class="form-group">
        <label for="name">名前 *</label>
        <input type="text" id="name" name="name" required>
      </div>
      <div class="form-group">
        <label for="email">メールアドレス</label>
        <input type="email" id="email" name="email">
      </div>
      <div class="form-group">
        <label for="address">住所</label>
        <input type="text" id="address" name="address">
      </div>
      <div class="form-group">
        <label for="phone">電話番号</label>
        <input type="tel" id="phone" name="phone">
      </div>
      <div class="form-group">
        <label for="logo">ロゴURL</label>
        <input type="text" id="logo" name="logo">
      </div>
      <div class="form-group">
        <label for="siteName">サイト名</label>
        <input type="text" id="siteName" name="siteName">
      </div>
      <div class="form-group">
        <label for="description">説明</label>
        <textarea id="description" name="description"></textarea>
      </div>
      <div class="form-group">
        <label for="imageUrl">画像URL</label>
        <input type="text" id="imageUrl" name="imageUrl">
      </div>
      <div class="form-group">
        <div class="checkbox-group">
          <input type="checkbox" id="isActive" name="isActive" value="true" checked>
          <label for="isActive">有効</label>
        </div>
      </div>
      <button type="submit" class="btn">作成</button>
    </form>
  </div>
</body>
</html>
    `;
  }

  private renderPagination(pagination: { currentPage: number; totalPages: number }): string {
    if (pagination.totalPages <= 1) return '';

    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      if (i === pagination.currentPage) {
        pages.push(`<span class="current">${i}</span>`);
      } else {
        pages.push(`<a href="${this.adminPath}/organizations?page=${i}">${i}</a>`);
      }
    }

    return `<div class="pagination">${pages.join('')}</div>`;
  }

  private renderError(message: string): string {
    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>エラー - First Try</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
    }
    .error {
      color: #dc3545;
      font-size: 18px;
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="error">${this.escapeHtml(message)}</div>
    <a href="${this.adminPath}/organizations" class="btn">一覧に戻る</a>
  </div>
</body>
</html>
    `;
  }

  // ==================== Staff Management ====================

  @Get('staff')
  async listStaff(
    @Res() res: FastifyReply,
    @Query('organizationId') organizationId?: string,
    @Query('page') page?: string,
  ) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      const pageNum = page ? parseInt(page, 10) : 1;
      const pageSize = 20;
      const skip = (pageNum - 1) * pageSize;

      const result = await this.getEmployeesUseCase.execute(organizationId, {
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      });

      const organization = await this.getOrganizationUseCase.execute(organizationId);
      const storesResult = await this.getStoresUseCase.execute(organizationId, { take: 1000 });
      const stores = storesResult.items;

      const totalPages = Math.ceil(result.total / pageSize);

      const html = this.renderStaffList(result.items, stores, organization, {
        currentPage: pageNum,
        totalPages,
        total: result.total,
      });

      res.type('text/html; charset=utf-8');
      res.status(HttpStatus.OK).send(html);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('組織が見つかりません'));
      } else {
        this.logger.error('Failed to list staff', error);
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .send(this.renderError('スタッフ一覧の取得に失敗しました'));
      }
    }
  }

  @Get('staff/:id')
  async getStaff(
    @Res() res: FastifyReply,
    @Param('id') id: string,
    @Query('organizationId') organizationId?: string,
  ) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      const employee = await this.getEmployeeUseCase.execute(id, organizationId);
      const organization = await this.getOrganizationUseCase.execute(organizationId);
      const storesResult = await this.getStoresUseCase.execute(organizationId, { take: 1000 });
      const stores = storesResult.items;

      const html = this.renderStaffDetail(employee, stores, organization);
      res.type('text/html; charset=utf-8');
      res.status(HttpStatus.OK).send(html);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('スタッフが見つかりません'));
      } else {
        this.logger.error('Failed to get staff', error);
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .send(this.renderError('スタッフの取得に失敗しました'));
      }
    }
  }

  @Get('staff/new')
  async newStaff(@Res() res: FastifyReply, @Query('organizationId') organizationId?: string) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      const organization = await this.getOrganizationUseCase.execute(organizationId);
      const storesResult = await this.getStoresUseCase.execute(organizationId, { take: 1000 });
      const stores = storesResult.items;

      const html = this.renderNewStaffForm(stores, organization);
      res.type('text/html; charset=utf-8');
      res.status(HttpStatus.OK).send(html);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('組織が見つかりません'));
      } else {
        this.logger.error('Failed to render new staff form', error);
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .send(this.renderError('スタッフ作成フォームの表示に失敗しました'));
      }
    }
  }

  @Post('staff')
  async createStaff(
    @Res() res: FastifyReply,
    @Body() dto: any,
    @Query('organizationId') organizationId?: string,
  ) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      // フォームデータの変換
      const normalizedDto: CreateEmployeeDto = {
        name: dto.name,
        email: dto.email,
        password: dto.password,
        storeIds: dto.storeIds ? (Array.isArray(dto.storeIds) ? dto.storeIds : [dto.storeIds]) : [],
        isOwner: dto.isOwner === 'true' || dto.isOwner === true,
      };

      await this.createEmployeeUseCase.execute(normalizedDto, organizationId);
      res.redirect(302, `${this.adminPath}/staff?organizationId=${organizationId}`);
    } catch (error) {
      this.logger.error('Failed to create staff', error);
      res.status(HttpStatus.BAD_REQUEST).send(this.renderError('スタッフの作成に失敗しました'));
    }
  }

  @Post('staff/:id')
  async updateStaff(
    @Res() res: FastifyReply,
    @Param('id') id: string,
    @Body() dto: any,
    @Query('organizationId') organizationId?: string,
  ) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      // フォームデータの変換
      const normalizedDto: UpdateEmployeeDto = {
        name: dto.name || undefined,
        email: dto.email || undefined,
        password: dto.password || undefined,
        storeIds: dto.storeIds
          ? Array.isArray(dto.storeIds)
            ? dto.storeIds
            : [dto.storeIds]
          : undefined,
        isOwner:
          dto.isOwner !== undefined ? dto.isOwner === 'true' || dto.isOwner === true : undefined,
      };

      await this.updateEmployeeUseCase.execute(id, normalizedDto, organizationId);
      res.redirect(302, `${this.adminPath}/staff/${id}?organizationId=${organizationId}`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('スタッフが見つかりません'));
      } else {
        this.logger.error('Failed to update staff', error);
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('スタッフの更新に失敗しました'));
      }
    }
  }

  @Post('staff/:id/delete')
  async deleteStaff(
    @Res() res: FastifyReply,
    @Param('id') id: string,
    @Query('organizationId') organizationId?: string,
  ) {
    try {
      if (!organizationId) {
        res.status(HttpStatus.BAD_REQUEST).send(this.renderError('組織IDが指定されていません'));
        return;
      }

      await this.deleteEmployeeUseCase.execute(id, organizationId);
      res.redirect(302, `${this.adminPath}/staff?organizationId=${organizationId}`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).send(this.renderError('スタッフが見つかりません'));
      } else {
        this.logger.error('Failed to delete staff', error);
        res
          .status(HttpStatus.INTERNAL_SERVER_ERROR)
          .send(this.renderError('スタッフの削除に失敗しました'));
      }
    }
  }

  private renderStaffList(
    staff: any[],
    stores: any[],
    organization: any,
    pagination: { currentPage: number; totalPages: number; total: number },
  ): string {
    const storeMap = stores.reduce(
      (acc, store) => {
        acc[store.id] = store.name;
        return acc;
      },
      {} as Record<string, string>,
    );

    const rows = staff
      .map((s) => {
        const storeNames =
          s.storeIds && s.storeIds.length > 0
            ? s.storeIds.map((id: string) => storeMap[id] || id).join(', ')
            : '-';
        return `
      <tr>
        <td><a href="${this.adminPath}/staff/${s.id}?organizationId=${organization.id}">${this.escapeHtml(s.name)}</a></td>
        <td>${this.escapeHtml(s.email)}</td>
        <td>${storeNames}</td>
        <td>${s.isOwner ? '<span style="color: orange;">オーナー</span>' : 'スタッフ'}</td>
        <td>${s.createdAt ? new Date(s.createdAt).toLocaleString('ja-JP') : '-'}</td>
      </tr>
    `;
      })
      .join('');

    const paginationHtml = this.renderStaffPagination(pagination, organization.id);

    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>スタッフ管理 - ${this.escapeHtml(organization.name)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
      margin-right: 10px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    .btn-danger {
      background-color: #dc3545;
    }
    .btn-danger:hover {
      background-color: #c82333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }
    th {
      background-color: #f8f9fa;
      font-weight: 600;
      color: #333;
    }
    tr:hover {
      background-color: #f8f9fa;
    }
    a {
      color: #007bff;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    .pagination {
      margin-top: 20px;
      text-align: center;
    }
    .pagination a, .pagination span {
      display: inline-block;
      padding: 8px 12px;
      margin: 0 4px;
      border: 1px solid #ddd;
      border-radius: 4px;
      text-decoration: none;
      color: #007bff;
    }
    .pagination .current {
      background-color: #007bff;
      color: white;
      border-color: #007bff;
    }
    .pagination a:hover {
      background-color: #f8f9fa;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>スタッフ管理 - ${this.escapeHtml(organization.name)}</h1>
    <div class="actions">
      <a href="${this.adminPath}/organizations" class="btn">組織一覧に戻る</a>
      <a href="${this.adminPath}/staff/new?organizationId=${organization.id}" class="btn">新規スタッフ作成</a>
    </div>
    <table>
      <thead>
        <tr>
          <th>氏名</th>
          <th>メールアドレス</th>
          <th>所属店舗</th>
          <th>権限</th>
          <th>作成日時</th>
        </tr>
      </thead>
      <tbody>
        ${rows || '<tr><td colspan="5" style="text-align: center;">スタッフがありません</td></tr>'}
      </tbody>
    </table>
    ${paginationHtml}
  </div>
</body>
</html>
    `;
  }

  private renderStaffDetail(employee: any, stores: any[], organization: any): string {
    const storeCheckboxes = stores
      .map(
        (store) => `
      <div style="margin-bottom: 8px;">
        <input type="checkbox" id="store-${store.id}" name="storeIds" value="${store.id}" ${
          employee.storeIds && employee.storeIds.includes(store.id) ? 'checked' : ''
        }>
        <label for="store-${store.id}">${this.escapeHtml(store.name)}</label>
      </div>
    `,
      )
      .join('');

    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>スタッフ詳細 - ${this.escapeHtml(employee.name)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
      margin-right: 10px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    .btn-danger {
      background-color: #dc3545;
    }
    .btn-danger:hover {
      background-color: #c82333;
    }
    form {
      margin-top: 20px;
    }
    .form-group {
      margin-bottom: 20px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      color: #333;
    }
    input[type="text"],
    input[type="email"],
    input[type="password"] {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
    .checkbox-group {
      display: flex;
      align-items: center;
    }
    .store-checkboxes {
      max-height: 200px;
      overflow-y: auto;
      border: 1px solid #ddd;
      padding: 10px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>スタッフ詳細</h1>
    <div class="actions">
      <a href="${this.adminPath}/staff?organizationId=${organization.id}" class="btn">一覧に戻る</a>
      <form method="POST" action="${this.adminPath}/staff/${employee.id}/delete?organizationId=${organization.id}" style="display: inline;" onsubmit="return confirm('本当に削除しますか？');">
        <button type="submit" class="btn btn-danger">削除</button>
      </form>
    </div>
    <form method="POST" action="${this.adminPath}/staff/${employee.id}?organizationId=${organization.id}">
      <div class="form-group">
        <label for="name">氏名 *</label>
        <input type="text" id="name" name="name" value="${this.escapeHtml(employee.name)}" required>
      </div>
      <div class="form-group">
        <label for="email">メールアドレス *</label>
        <input type="email" id="email" name="email" value="${this.escapeHtml(employee.email)}" required>
      </div>
      <div class="form-group">
        <label for="password">パスワード（変更する場合のみ入力）</label>
        <input type="password" id="password" name="password" placeholder="8文字以上">
      </div>
      <div class="form-group">
        <label>所属店舗</label>
        <div class="store-checkboxes">
          ${storeCheckboxes || '<p>店舗がありません</p>'}
        </div>
      </div>
      <div class="form-group">
        <div class="checkbox-group">
          <input type="checkbox" id="isOwner" name="isOwner" value="true" ${employee.isOwner ? 'checked' : ''}>
          <label for="isOwner">オーナー権限</label>
        </div>
      </div>
      <button type="submit" class="btn">更新</button>
    </form>
  </div>
</body>
</html>
    `;
  }

  private renderNewStaffForm(stores: any[], organization: any): string {
    const storeCheckboxes = stores
      .map(
        (store) => `
      <div style="margin-bottom: 8px;">
        <input type="checkbox" id="store-${store.id}" name="storeIds" value="${store.id}">
        <label for="store-${store.id}">${this.escapeHtml(store.name)}</label>
      </div>
    `,
      )
      .join('');

    return `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>新規スタッフ作成 - First Try</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin: 0;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 {
      margin-top: 0;
      color: #333;
      border-bottom: 2px solid #007bff;
      padding-bottom: 10px;
    }
    .actions {
      margin-bottom: 20px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      border: none;
      cursor: pointer;
      font-size: 14px;
    }
    .btn:hover {
      background-color: #0056b3;
    }
    form {
      margin-top: 20px;
    }
    .form-group {
      margin-bottom: 20px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      color: #333;
    }
    input[type="text"],
    input[type="email"],
    input[type="password"] {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    input[type="checkbox"] {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
    .checkbox-group {
      display: flex;
      align-items: center;
    }
    .store-checkboxes {
      max-height: 200px;
      overflow-y: auto;
      border: 1px solid #ddd;
      padding: 10px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>新規スタッフ作成 - ${this.escapeHtml(organization.name)}</h1>
    <div class="actions">
      <a href="${this.adminPath}/staff?organizationId=${organization.id}" class="btn">一覧に戻る</a>
    </div>
    <form method="POST" action="${this.adminPath}/staff?organizationId=${organization.id}">
      <div class="form-group">
        <label for="name">氏名 *</label>
        <input type="text" id="name" name="name" required>
      </div>
      <div class="form-group">
        <label for="email">メールアドレス *</label>
        <input type="email" id="email" name="email" required>
      </div>
      <div class="form-group">
        <label for="password">パスワード *</label>
        <input type="password" id="password" name="password" required minlength="8" placeholder="8文字以上">
      </div>
      <div class="form-group">
        <label>所属店舗</label>
        <div class="store-checkboxes">
          ${storeCheckboxes || '<p>店舗がありません</p>'}
        </div>
      </div>
      <div class="form-group">
        <div class="checkbox-group">
          <input type="checkbox" id="isOwner" name="isOwner" value="true">
          <label for="isOwner">オーナー権限</label>
        </div>
      </div>
      <button type="submit" class="btn">作成</button>
    </form>
  </div>
</body>
</html>
    `;
  }

  private renderStaffPagination(
    pagination: { currentPage: number; totalPages: number },
    organizationId: string,
  ): string {
    if (pagination.totalPages <= 1) return '';

    const pages = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      if (i === pagination.currentPage) {
        pages.push(`<span class="current">${i}</span>`);
      } else {
        pages.push(
          `<a href="${this.adminPath}/staff?organizationId=${organizationId}&page=${i}">${i}</a>`,
        );
      }
    }

    return `<div class="pagination">${pages.join('')}</div>`;
  }

  private escapeHtml(text: string): string {
    if (!text) return '';
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }
}
