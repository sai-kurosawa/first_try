import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import * as fs from 'fs/promises';
import * as path from 'path';

interface CleanupResult {
  success: boolean;
  totalFiles: number;
  referencedFiles: number;
  unusedFiles: number;
  movedFiles: number;
  errorCount: number;
  dryRun: boolean;
  unusedFileList: string[];
  duration: number;
}

const FILE_CATEGORIES = ['courses', 'stores', 'organizations'] as const;

@Injectable()
export class CleanupUnusedFilesBatchService {
  private readonly logger = new Logger(CleanupUnusedFilesBatchService.name);
  private readonly baseDir = process.env.FILES_DIR || path.join(process.cwd(), 'files');

  constructor(private readonly prisma: PrismaService) {}

  async execute(dryRun: boolean): Promise<CleanupResult> {
    this.logger.log(`Starting cleanup unused files batch job (dryRun: ${dryRun})`);
    const startTime = Date.now();

    let movedFiles = 0;
    let errorCount = 0;

    try {
      const allFiles = await this.listAllFiles();
      const referencedPaths = await this.getReferencedPaths();
      const unusedFiles = allFiles.filter((filePath) => !referencedPaths.has(filePath));

      if (!dryRun) {
        for (const filePath of unusedFiles) {
          try {
            await this.moveToBackup(filePath);
            movedFiles++;
          } catch (error) {
            errorCount++;
            this.logger.error(
              `Failed to move file: ${filePath}`,
              error instanceof Error ? error.stack : String(error),
            );
          }
        }
      }

      const duration = Date.now() - startTime;
      this.logger.log(
        `Cleanup batch completed: total=${allFiles.length}, referenced=${referencedPaths.size}, unused=${unusedFiles.length}, moved=${movedFiles}, errors=${errorCount} (${duration}ms)`,
      );

      return {
        success: true,
        totalFiles: allFiles.length,
        referencedFiles: referencedPaths.size,
        unusedFiles: unusedFiles.length,
        movedFiles,
        errorCount,
        dryRun,
        unusedFileList: unusedFiles,
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error('Error in cleanup unused files batch job', error);
      return {
        success: false,
        totalFiles: 0,
        referencedFiles: 0,
        unusedFiles: 0,
        movedFiles,
        errorCount: errorCount + 1,
        dryRun,
        unusedFileList: [],
        duration,
      };
    }
  }

  private async listAllFiles(): Promise<string[]> {
    const files: string[] = [];

    for (const category of FILE_CATEGORIES) {
      const categoryDir = path.join(this.baseDir, category);
      try {
        const entries = await fs.readdir(categoryDir);
        for (const entry of entries) {
          const fullPath = path.join(categoryDir, entry);
          const stat = await fs.stat(fullPath);
          if (stat.isFile()) {
            files.push(`${category}/${entry}`);
          }
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
          this.logger.error(`Failed to read directory: ${categoryDir}`, error);
        }
      }
    }

    return files;
  }

  private async getReferencedPaths(): Promise<Set<string>> {
    const referencedPaths = new Set<string>();

    const [organizations, courses, stores, reviews] = await Promise.all([
      this.prisma.organization.findMany({
        select: { logo: true, imageUrl: true },
      }),
      this.prisma.course.findMany({
        select: { imageUrl: true, courseListImageUrl: true },
      }),
      this.prisma.store.findMany({
        select: { logo: true, imageUrl: true, courseListImageUrl: true },
      }),
      this.prisma.review.findMany({
        select: { photoUrls: true },
      }),
    ]);

    for (const org of organizations) {
      this.addPathIfLocal(referencedPaths, org.logo);
      this.addPathIfLocal(referencedPaths, org.imageUrl);
    }

    for (const course of courses) {
      this.addPathIfLocal(referencedPaths, course.imageUrl);
      this.addPathIfLocal(referencedPaths, course.courseListImageUrl);
    }

    for (const store of stores) {
      this.addPathIfLocal(referencedPaths, store.logo);
      this.addPathIfLocal(referencedPaths, store.imageUrl);
      this.addPathIfLocal(referencedPaths, store.courseListImageUrl);
    }

    for (const review of reviews) {
      this.parsePhotoUrls(review.photoUrls).forEach((url) => {
        this.addPathIfLocal(referencedPaths, url);
      });
    }

    return referencedPaths;
  }

  private addPathIfLocal(set: Set<string>, value: string | null | undefined): void {
    if (!value) return;
    const normalized = this.normalizeToRelativePath(value);
    if (normalized) {
      set.add(normalized);
    }
  }

  private normalizeToRelativePath(dbPath: string): string | null {
    if (!dbPath.startsWith('/files/')) return null;
    return dbPath.replace(/^\/files\//, '');
  }

  private parsePhotoUrls(photoUrls: string | null | undefined): string[] {
    if (!photoUrls) return [];

    const trimmed = photoUrls.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string' && item !== '');
        }
      } catch {
        // JSON parse failed, fall through to comma-separated handling
      }
    }

    return trimmed
      .split(',')
      .map((url) => url.trim())
      .filter((url) => url !== '');
  }

  private async moveToBackup(relativePath: string): Promise<void> {
    const sourcePath = path.join(this.baseDir, relativePath);
    const backupPath = path.join(this.baseDir, 'backup', relativePath);

    await fs.mkdir(path.dirname(backupPath), { recursive: true });
    await fs.rename(sourcePath, backupPath);

    this.logger.log(`Moved to backup: ${relativePath}`);
  }
}
