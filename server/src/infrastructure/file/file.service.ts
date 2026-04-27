import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);
  private readonly baseDir = process.env.FILES_DIR || path.join(process.cwd(), 'files');
  private readonly coursesDir = path.join(this.baseDir, 'courses');
  private directoriesInitialized = false;

  /**
   * 必要なディレクトリが存在することを確認し、存在しない場合は作成
   */
  private async ensureDirectoriesExist(): Promise<void> {
    if (this.directoriesInitialized) {
      return;
    }

    try {
      await fs.mkdir(this.coursesDir, { recursive: true });
      this.logger.log(`Directory ensured: ${this.coursesDir}`);
      this.directoriesInitialized = true;
    } catch (error) {
      this.logger.error(`Failed to create directory: ${this.coursesDir}`, error);
      throw error;
    }
  }

  /**
   * 画像ファイルを保存
   * @param fileBuffer ファイルのバッファ
   * @param originalFilename 元のファイル名
   * @param category カテゴリ（例: 'courses', 'stores', 'organizations'）
   * @returns 保存されたファイルのパス（例: '/files/courses/uuid.jpg'）
   */
  async saveImage(
    fileBuffer: Buffer,
    originalFilename: string,
    category: 'courses' | 'stores' | 'organizations' = 'courses',
  ): Promise<string> {
    // ディレクトリが存在することを確認
    await this.ensureDirectoriesExist();

    // ファイル拡張子を取得
    const ext = path.extname(originalFilename).toLowerCase();

    // 許可された画像拡張子をチェック
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    if (!allowedExtensions.includes(ext)) {
      throw new Error(`Invalid file type. Allowed types: ${allowedExtensions.join(', ')}`);
    }

    // UUIDベースのファイル名を生成
    const filename = `${randomUUID()}${ext}`;
    const categoryDir = path.join(this.baseDir, category);
    const filePath = path.join(categoryDir, filename);

    // ディレクトリが存在することを確認（カテゴリごと）
    await fs.mkdir(categoryDir, { recursive: true });

    // ファイルを保存
    await fs.writeFile(filePath, fileBuffer);

    this.logger.log(`File saved: ${filePath}`);

    // 返すパスは /files/category/filename 形式
    return `/files/${category}/${filename}`;
  }

  /**
   * ファイルを削除
   * @param filePath ファイルパス（例: '/files/courses/uuid.jpg'）
   */
  async deleteFile(filePath: string): Promise<void> {
    // /files/ プレフィックスを削除して実際のパスに変換
    const relativePath = filePath.replace(/^\/files\//, '');
    const fullPath = path.join(this.baseDir, relativePath);

    try {
      await fs.unlink(fullPath);
      this.logger.log(`File deleted: ${fullPath}`);
    } catch (error) {
      // ファイルが存在しない場合はエラーを無視
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        this.logger.error(`Failed to delete file: ${fullPath}`, error);
        throw error;
      }
    }
  }

  /**
   * ファイルが存在するか確認
   * @param filePath ファイルパス（例: '/files/courses/uuid.jpg'）
   * @returns ファイルが存在するかどうか
   */
  async fileExists(filePath: string): Promise<boolean> {
    const relativePath = filePath.replace(/^\/files\//, '');
    const fullPath = path.join(this.baseDir, relativePath);

    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * ファイルの実際のパスを取得（静的ファイル配信用）
   * @param filePath ファイルパス（例: '/files/courses/uuid.jpg'）
   * @returns 実際のファイルシステムパス
   */
  getFilePath(filePath: string): string {
    const relativePath = filePath.replace(/^\/files\//, '');
    return path.join(this.baseDir, relativePath);
  }
}
