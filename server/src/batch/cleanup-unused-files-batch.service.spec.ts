import { Test, TestingModule } from '@nestjs/testing';
import { CleanupUnusedFilesBatchService } from './cleanup-unused-files-batch.service';
import { PrismaService } from '../infrastructure/persistence/prisma.service';
import * as fs from 'fs/promises';
import * as path from 'path';

jest.mock('fs/promises');

const mockedFs = jest.mocked(fs);

describe('CleanupUnusedFilesBatchService', () => {
  let service: CleanupUnusedFilesBatchService;
  let prisma: {
    organization: { findMany: jest.Mock };
    course: { findMany: jest.Mock };
    store: { findMany: jest.Mock };
    review: { findMany: jest.Mock };
  };

  const baseDir = path.join(process.cwd(), 'files');

  beforeEach(async () => {
    prisma = {
      organization: { findMany: jest.fn().mockResolvedValue([]) },
      course: { findMany: jest.fn().mockResolvedValue([]) },
      store: { findMany: jest.fn().mockResolvedValue([]) },
      review: { findMany: jest.fn().mockResolvedValue([]) },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [CleanupUnusedFilesBatchService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<CleanupUnusedFilesBatchService>(CleanupUnusedFilesBatchService);

    jest.clearAllMocks();
  });

  const setupFilesystem = (files: Record<string, string[]>) => {
    mockedFs.readdir.mockImplementation(async (dirPath: unknown) => {
      const dir = dirPath as string;
      for (const [category, fileList] of Object.entries(files)) {
        if (dir === path.join(baseDir, category)) {
          return fileList as unknown as Awaited<ReturnType<typeof fs.readdir>>;
        }
      }
      const err = new Error('ENOENT') as NodeJS.ErrnoException;
      err.code = 'ENOENT';
      throw err;
    });

    mockedFs.stat.mockResolvedValue({ isFile: () => true } as Awaited<ReturnType<typeof fs.stat>>);
    mockedFs.mkdir.mockResolvedValue(undefined);
    mockedFs.rename.mockResolvedValue(undefined);
  };

  describe('正常系: 未使用ファイルの特定と移動', () => {
    it('未使用ファイルを正しく特定し移動する', async () => {
      setupFilesystem({
        courses: ['used.jpg', 'unused.jpg'],
        stores: ['store-logo.png'],
        organizations: [],
      });

      prisma.course.findMany.mockResolvedValue([
        { imageUrl: '/files/courses/used.jpg', courseListImageUrl: null },
      ]);

      const result = await service.execute(false);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(3);
      expect(result.referencedFiles).toBe(1);
      expect(result.unusedFiles).toBe(2);
      expect(result.movedFiles).toBe(2);
      expect(result.errorCount).toBe(0);
      expect(result.dryRun).toBe(false);
      expect(result.unusedFileList).toEqual(
        expect.arrayContaining(['stores/store-logo.png', 'courses/unused.jpg']),
      );

      expect(mockedFs.rename).toHaveBeenCalledTimes(2);
    });
  });

  describe('ドライラン', () => {
    it('ファイル移動を行わず一覧のみ返却する', async () => {
      setupFilesystem({
        courses: ['unused1.jpg', 'unused2.jpg'],
        stores: [],
        organizations: [],
      });

      const result = await service.execute(true);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(2);
      expect(result.unusedFiles).toBe(2);
      expect(result.movedFiles).toBe(0);
      expect(result.dryRun).toBe(true);
      expect(result.unusedFileList).toHaveLength(2);

      expect(mockedFs.rename).not.toHaveBeenCalled();
      expect(mockedFs.mkdir).not.toHaveBeenCalled();
    });
  });

  describe('全ファイル使用中', () => {
    it('移動対象がない場合、movedFiles=0を返す', async () => {
      setupFilesystem({
        courses: ['course-img.jpg'],
        stores: ['store-logo.png'],
        organizations: ['org-logo.png'],
      });

      prisma.course.findMany.mockResolvedValue([
        { imageUrl: '/files/courses/course-img.jpg', courseListImageUrl: null },
      ]);
      prisma.store.findMany.mockResolvedValue([
        { logo: '/files/stores/store-logo.png', imageUrl: null, courseListImageUrl: null },
      ]);
      prisma.organization.findMany.mockResolvedValue([
        { logo: '/files/organizations/org-logo.png', imageUrl: null },
      ]);

      const result = await service.execute(false);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(3);
      expect(result.referencedFiles).toBe(3);
      expect(result.unusedFiles).toBe(0);
      expect(result.movedFiles).toBe(0);
      expect(result.unusedFileList).toEqual([]);

      expect(mockedFs.rename).not.toHaveBeenCalled();
    });
  });

  describe('ファイルなし（空ディレクトリ）', () => {
    it('ファイルがない場合は全カウント0を返す', async () => {
      setupFilesystem({
        courses: [],
        stores: [],
        organizations: [],
      });

      const result = await service.execute(false);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(0);
      expect(result.unusedFiles).toBe(0);
      expect(result.movedFiles).toBe(0);
    });
  });

  describe('移動エラーハンドリング', () => {
    it('個別のファイル移動エラーでもカウントし処理を継続する', async () => {
      setupFilesystem({
        courses: ['fail.jpg', 'success.jpg'],
        stores: [],
        organizations: [],
      });

      mockedFs.rename.mockImplementation(async (src: unknown) => {
        const srcPath = src as string;
        if (srcPath.includes('fail.jpg')) {
          throw new Error('Permission denied');
        }
      });

      const result = await service.execute(false);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(2);
      expect(result.unusedFiles).toBe(2);
      expect(result.movedFiles).toBe(1);
      expect(result.errorCount).toBe(1);
    });
  });

  describe('photoUrlsパース', () => {
    it('JSON配列形式のphotoUrlsを正しくパースする', async () => {
      setupFilesystem({
        courses: ['photo1.jpg', 'photo2.jpg', 'unused.jpg'],
        stores: [],
        organizations: [],
      });

      prisma.review.findMany.mockResolvedValue([
        { photoUrls: '["/files/courses/photo1.jpg","/files/courses/photo2.jpg"]' },
      ]);

      const result = await service.execute(true);

      expect(result.referencedFiles).toBe(2);
      expect(result.unusedFiles).toBe(1);
      expect(result.unusedFileList).toEqual(['courses/unused.jpg']);
    });

    it('カンマ区切り形式のphotoUrlsを正しくパースする', async () => {
      setupFilesystem({
        courses: ['photo1.jpg', 'photo2.jpg', 'unused.jpg'],
        stores: [],
        organizations: [],
      });

      prisma.review.findMany.mockResolvedValue([
        { photoUrls: '/files/courses/photo1.jpg,/files/courses/photo2.jpg' },
      ]);

      const result = await service.execute(true);

      expect(result.referencedFiles).toBe(2);
      expect(result.unusedFiles).toBe(1);
      expect(result.unusedFileList).toEqual(['courses/unused.jpg']);
    });

    it('nullまたは空文字のphotoUrlsを正しく処理する', async () => {
      setupFilesystem({
        courses: ['unused.jpg'],
        stores: [],
        organizations: [],
      });

      prisma.review.findMany.mockResolvedValue([
        { photoUrls: null },
        { photoUrls: '' },
        { photoUrls: '  ' },
      ]);

      const result = await service.execute(true);

      expect(result.referencedFiles).toBe(0);
      expect(result.unusedFiles).toBe(1);
    });
  });

  describe('外部URLの除外', () => {
    it('/files/で始まらないURLは参照としてカウントしない', async () => {
      setupFilesystem({
        courses: ['local.jpg'],
        stores: [],
        organizations: [],
      });

      prisma.course.findMany.mockResolvedValue([
        { imageUrl: 'https://example.com/image.jpg', courseListImageUrl: null },
      ]);

      const result = await service.execute(true);

      expect(result.referencedFiles).toBe(0);
      expect(result.unusedFiles).toBe(1);
    });
  });

  describe('ディレクトリが存在しない場合', () => {
    it('ENOENT以外のエラーはログ出力し空として扱う', async () => {
      mockedFs.readdir.mockImplementation(async (dirPath: unknown) => {
        const dir = dirPath as string;
        if (dir === path.join(baseDir, 'courses')) {
          return ['file.jpg'] as unknown as Awaited<ReturnType<typeof fs.readdir>>;
        }
        if (dir === path.join(baseDir, 'stores')) {
          const err = new Error('EACCES') as NodeJS.ErrnoException;
          err.code = 'EACCES';
          throw err;
        }
        const err = new Error('ENOENT') as NodeJS.ErrnoException;
        err.code = 'ENOENT';
        throw err;
      });

      mockedFs.stat.mockResolvedValue({
        isFile: () => true,
      } as Awaited<ReturnType<typeof fs.stat>>);

      const result = await service.execute(true);

      expect(result.success).toBe(true);
      expect(result.totalFiles).toBe(1);
    });
  });

  describe('全体エラー', () => {
    it('DB接続エラー時はsuccess=falseを返す', async () => {
      prisma.organization.findMany.mockRejectedValue(new Error('DB connection failed'));

      mockedFs.readdir.mockResolvedValue(['file.jpg'] as unknown as Awaited<
        ReturnType<typeof fs.readdir>
      >);
      mockedFs.stat.mockResolvedValue({
        isFile: () => true,
      } as Awaited<ReturnType<typeof fs.stat>>);

      const result = await service.execute(false);

      expect(result.success).toBe(false);
      expect(result.errorCount).toBeGreaterThan(0);
    });
  });

  describe('複数テーブルからの参照', () => {
    it('全テーブルの全カラムから参照を収集する', async () => {
      setupFilesystem({
        courses: ['c1.jpg', 'c2.jpg'],
        stores: ['s1.png', 's2.png', 's3.png'],
        organizations: ['o1.png', 'o2.png'],
      });

      prisma.organization.findMany.mockResolvedValue([
        { logo: '/files/organizations/o1.png', imageUrl: '/files/organizations/o2.png' },
      ]);
      prisma.course.findMany.mockResolvedValue([
        { imageUrl: '/files/courses/c1.jpg', courseListImageUrl: '/files/courses/c2.jpg' },
      ]);
      prisma.store.findMany.mockResolvedValue([
        {
          logo: '/files/stores/s1.png',
          imageUrl: '/files/stores/s2.png',
          courseListImageUrl: '/files/stores/s3.png',
        },
      ]);

      const result = await service.execute(true);

      expect(result.totalFiles).toBe(7);
      expect(result.referencedFiles).toBe(7);
      expect(result.unusedFiles).toBe(0);
    });
  });

  describe('バックアップディレクトリ構造', () => {
    it('カテゴリのディレクトリ構造を保持して移動する', async () => {
      setupFilesystem({
        courses: ['unused.jpg'],
        stores: [],
        organizations: [],
      });

      await service.execute(false);

      expect(mockedFs.mkdir).toHaveBeenCalledWith(path.join(baseDir, 'backup', 'courses'), {
        recursive: true,
      });
      expect(mockedFs.rename).toHaveBeenCalledWith(
        path.join(baseDir, 'courses', 'unused.jpg'),
        path.join(baseDir, 'backup', 'courses', 'unused.jpg'),
      );
    });
  });
});
