import {
  Controller,
  Post,
  Get,
  UseGuards,
  Req,
  Param,
  Res,
  BadRequestException,
  NotFoundException,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyRequest, FastifyReply } from 'fastify';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../infrastructure/auth/jwt-auth.guard';
import {
  OrganizationGuard,
  RequestWithOrganization,
} from '../../infrastructure/auth/organization.guard';
import { FileService } from '../../infrastructure/file/file.service';
import { FileUploadResponseDto } from '../../application/file/dto/file.dto';
import * as path from 'path';
import * as fs from 'fs/promises';

// Fastify multipartの型定義
interface MultipartFile {
  filename: string;
  mimetype: string;
  encoding: string;
  toBuffer(): Promise<Buffer>;
  fields?: Record<string, { value: string }>;
}

// FastifyRequestにfile()メソッドを追加する型拡張
interface FastifyRequestWithFile extends FastifyRequest {
  file(): Promise<MultipartFile | undefined>;
}

@ApiTags('files')
@ApiBearerAuth()
@Controller(':organizationCode/manage/files')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class FileController {
  private readonly logger = new Logger(FileController.name);

  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Upload an image file' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        category: {
          type: 'string',
          enum: ['courses', 'stores', 'organizations'],
          default: 'courses',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully',
    type: FileUploadResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadFile(
    @Req() req: RequestWithOrganization & FastifyRequest,
  ): Promise<FileUploadResponseDto> {
    const startTime = Date.now();
    // Fastify multipartプラグインが追加するfile()メソッドを使用
    const fastifyReq = req as RequestWithOrganization & FastifyRequestWithFile;
    const data = await fastifyReq.file();

    if (!data) {
      this.logger.warn(`[POST] /${req.organization.code}/manage/files/upload - No file provided`);
      throw new BadRequestException('No file provided');
    }

    // ファイルバッファを読み込む
    const buffer = await data.toBuffer();

    this.logger.log(
      `[POST] /${req.organization.code}/manage/files/upload - filename: ${data.filename}, mimetype: ${data.mimetype}, size: ${buffer.length} bytes, employeeId: ${req.user.employeeId}`,
    );

    // ファイルタイプの検証
    const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimeTypes.includes(data.mimetype)) {
      this.logger.warn(
        `[POST] /${req.organization.code}/manage/files/upload - Invalid file type: ${data.mimetype}`,
      );
      throw new BadRequestException(
        `Invalid file type. Allowed types: ${allowedMimeTypes.join(', ')}`,
      );
    }

    // ファイルサイズの検証（5MB制限）
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (buffer.length > maxSize) {
      this.logger.warn(
        `[POST] /${req.organization.code}/manage/files/upload - File size exceeds limit: ${buffer.length} bytes`,
      );
      throw new BadRequestException('File size exceeds 5MB limit');
    }

    // カテゴリを取得（デフォルトは 'courses'）
    // Fastify multipartでは、fieldsは別途パースする必要がある
    let category: 'courses' | 'stores' | 'organizations' = 'courses';
    if (data.fields && typeof data.fields === 'object') {
      const categoryField = data.fields.category;
      if (categoryField && typeof categoryField === 'object' && 'value' in categoryField) {
        const categoryValue = categoryField.value as string;
        // 許可されたカテゴリのみ受け付ける
        if (
          categoryValue === 'courses' ||
          categoryValue === 'stores' ||
          categoryValue === 'organizations'
        ) {
          category = categoryValue;
        } else {
          throw new BadRequestException(
            `Invalid category. Allowed categories: courses, stores, organizations`,
          );
        }
      }
    }

    try {
      // ファイルを保存
      const url = await this.fileService.saveImage(buffer, data.filename, category);
      const duration = Date.now() - startTime;
      this.logger.log(
        `[POST] /${req.organization.code}/manage/files/upload - Success - url: ${url}, category: ${category} (${duration}ms)`,
      );
      return new FileUploadResponseDto({ url });
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `[POST] /${req.organization.code}/manage/files/upload - Failed - filename: ${data.filename} (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  @Get('courses/:filename')
  @ApiOperation({ summary: 'Get an image file' })
  @ApiParam({ name: 'organizationCode', description: 'Organization Code', type: String })
  @ApiParam({ name: 'filename', description: 'File name', type: String })
  @ApiResponse({ status: 200, description: 'File retrieved successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFile(@Param('filename') filename: string, @Res() reply: FastifyReply): Promise<void> {
    const startTime = Date.now();
    this.logger.debug(`[GET] /files/courses/${filename} - Request received`);

    try {
      // ファイル名のサニタイズ（パストラバーサル攻撃を防ぐ）
      const sanitizedFilename = path.basename(filename);
      const filePath = `/files/courses/${sanitizedFilename}`;

      // ファイルが存在するか確認
      const exists = await this.fileService.fileExists(filePath);
      if (!exists) {
        this.logger.warn(`[GET] /files/courses/${filename} - File not found`);
        throw new NotFoundException('File not found');
      }

      // 実際のファイルパスを取得
      const actualPath = this.fileService.getFilePath(filePath);

      // ファイルを読み込んで送信
      const fileBuffer = await fs.readFile(actualPath);
      const ext = path.extname(filename).toLowerCase();
      const contentType = this.getContentType(ext);

      const duration = Date.now() - startTime;
      this.logger.debug(
        `[GET] /files/courses/${filename} - Success - size: ${fileBuffer.length} bytes (${duration}ms)`,
      );

      reply.type(contentType);
      reply.send(fileBuffer);
    } catch (error) {
      const duration = Date.now() - startTime;
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(
        `[GET] /files/courses/${filename} - Failed (${duration}ms)`,
        error instanceof Error ? error.stack : String(error),
      );
      throw error;
    }
  }

  /**
   * 拡張子からContent-Typeを取得
   */
  private getContentType(ext: string): string {
    const contentTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
    };
    return contentTypes[ext] || 'application/octet-stream';
  }
}
