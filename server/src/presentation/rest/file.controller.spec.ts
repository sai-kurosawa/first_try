import { Test, TestingModule } from '@nestjs/testing';
import { FileController } from './file.controller';
import { FileService } from '../../infrastructure/file/file.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import {
  RequestWithOrganization,
  OrganizationGuard,
} from '../../infrastructure/auth/organization.guard';
import { Organization } from '../../domain/organization/organization.entity';
import { ORGANIZATION_REPOSITORY } from '../../domain/organization/organization.repository';
import { FastifyRequest, FastifyReply } from 'fastify';
import * as fs from 'fs/promises';
import * as path from 'path';

// fs/promisesをモック
jest.mock('fs/promises');

describe('FileController', () => {
  let controller: FileController;
  let fileService: jest.Mocked<FileService>;

  const mockOrganizationId = 'org-1';

  const mockOrganization = Organization.reconstitute({
    id: mockOrganizationId,
    code: 'org1',
    name: 'Test Org',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const mockUser = {
    employeeId: 'emp-1',
    email: 'test@example.com',
    organizationId: mockOrganizationId,
    storeIds: ['store-1'],
    isOwner: false,
  };

  const mockRequest = {
    user: mockUser,
    organization: mockOrganization,
  } as unknown as RequestWithOrganization & FastifyRequest;

  const mockReply = {
    type: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
  } as unknown as FastifyReply;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FileController],
      providers: [
        {
          provide: FileService,
          useValue: {
            saveImage: jest.fn(),
            deleteFile: jest.fn(),
            fileExists: jest.fn(),
            getFilePath: jest.fn(),
          },
        },
        OrganizationGuard,
        {
          provide: ORGANIZATION_REPOSITORY,
          useValue: { findByCode: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get<FileController>(FileController);
    fileService = module.get(FileService);
  });

  describe('uploadFile', () => {
    const mockFileData = {
      filename: 'test.jpg',
      mimetype: 'image/jpeg',
      encoding: '7bit',
      toBuffer: jest.fn().mockResolvedValue(Buffer.from('test image data')),
      fields: {},
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should upload a file successfully', async () => {
      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(mockFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test-uuid.jpg');

      const result = await controller.uploadFile(mockReq);

      expect(mockReq.file).toHaveBeenCalled();
      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'courses');
      expect(result).toEqual({ url: '/files/courses/test-uuid.jpg' });
    });

    it('should throw BadRequestException when no file is provided', async () => {
      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(undefined),
      } as any;

      await expect(controller.uploadFile(mockReq)).rejects.toThrow(BadRequestException);
      await expect(controller.uploadFile(mockReq)).rejects.toThrow('No file provided');
    });

    it('should throw BadRequestException for invalid MIME type', async () => {
      const invalidFileData = {
        ...mockFileData,
        mimetype: 'application/pdf',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(invalidFileData),
      } as any;

      await expect(controller.uploadFile(mockReq)).rejects.toThrow(BadRequestException);
      await expect(controller.uploadFile(mockReq)).rejects.toThrow('Invalid file type');
    });

    it('should accept image/jpeg MIME type', async () => {
      const jpegFileData = {
        ...mockFileData,
        mimetype: 'image/jpeg',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(jpegFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalled();
    });

    it('should accept image/jpg MIME type', async () => {
      const jpgFileData = {
        ...mockFileData,
        mimetype: 'image/jpg',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(jpgFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalled();
    });

    it('should accept image/png MIME type', async () => {
      const pngFileData = {
        ...mockFileData,
        mimetype: 'image/png',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(pngFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.png');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalled();
    });

    it('should accept image/gif MIME type', async () => {
      const gifFileData = {
        ...mockFileData,
        mimetype: 'image/gif',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(gifFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.gif');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalled();
    });

    it('should accept image/webp MIME type', async () => {
      const webpFileData = {
        ...mockFileData,
        mimetype: 'image/webp',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(webpFileData),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.webp');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalled();
    });

    it('should throw BadRequestException when file size exceeds 5MB', async () => {
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024); // 6MB
      const largeFileData = {
        ...mockFileData,
        toBuffer: jest.fn().mockResolvedValue(largeBuffer),
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(largeFileData),
      } as any;

      await expect(controller.uploadFile(mockReq)).rejects.toThrow(BadRequestException);
      await expect(controller.uploadFile(mockReq)).rejects.toThrow('File size exceeds 5MB limit');
    });

    it('should use default category "courses" when not provided', async () => {
      const fileDataWithoutCategory = {
        ...mockFileData,
        fields: undefined,
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithoutCategory),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'courses');
    });

    it('should use category from fields when provided', async () => {
      const fileDataWithCategory = {
        ...mockFileData,
        fields: {
          category: { value: 'courses' },
        },
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithCategory),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'courses');
    });

    it('should accept stores category', async () => {
      const fileDataWithStores = {
        ...mockFileData,
        fields: {
          category: { value: 'stores' },
        },
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithStores),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/stores/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'stores');
    });

    it('should accept organizations category', async () => {
      const fileDataWithOrganizations = {
        ...mockFileData,
        fields: {
          category: { value: 'organizations' },
        },
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithOrganizations),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/organizations/test.jpg');

      await controller.uploadFile(mockReq);

      expect(fileService.saveImage).toHaveBeenCalledWith(
        expect.any(Buffer),
        'test.jpg',
        'organizations',
      );
    });

    it('should handle fields that are not objects', async () => {
      const fileDataWithInvalidFields = {
        ...mockFileData,
        fields: 'invalid',
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithInvalidFields),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      // デフォルトの'courses'が使用される
      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'courses');
    });

    it('should handle category field that is not an object', async () => {
      const fileDataWithInvalidCategory = {
        ...mockFileData,
        fields: {
          category: 'invalid',
        },
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithInvalidCategory),
      } as any;

      fileService.saveImage.mockResolvedValue('/files/courses/test.jpg');

      await controller.uploadFile(mockReq);

      // デフォルトの'courses'が使用される
      expect(fileService.saveImage).toHaveBeenCalledWith(expect.any(Buffer), 'test.jpg', 'courses');
    });

    it('should throw BadRequestException for invalid category', async () => {
      const fileDataWithInvalidCategory = {
        ...mockFileData,
        fields: {
          category: { value: 'invalid-category' },
        },
      };

      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(fileDataWithInvalidCategory),
      } as any;

      await expect(controller.uploadFile(mockReq)).rejects.toThrow(
        'Invalid category. Allowed categories: courses, stores, organizations',
      );

      expect(fileService.saveImage).not.toHaveBeenCalled();
    });

    it('should handle errors when uploading a file', async () => {
      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(mockFileData),
      } as any;

      const error = new Error('File service error');
      fileService.saveImage.mockRejectedValue(error);

      await expect(controller.uploadFile(mockReq)).rejects.toThrow('File service error');
    });

    it('should handle non-Error objects when uploading a file', async () => {
      const mockReq = {
        ...mockRequest,
        file: jest.fn().mockResolvedValue(mockFileData),
      } as any;

      const error = { message: 'String error' };
      fileService.saveImage.mockRejectedValue(error);

      await expect(controller.uploadFile(mockReq)).rejects.toEqual(error);
    });
  });

  describe('getFile', () => {
    const mockReadFile = fs.readFile as jest.MockedFunction<typeof fs.readFile>;
    let mockPathBasename: jest.SpyInstance;
    let mockPathExtname: jest.SpyInstance;

    beforeEach(() => {
      jest.clearAllMocks();
      mockReadFile.mockResolvedValue(Buffer.from('test image data'));
      // path.basenameとpath.extnameをスパイとして設定（実際の実装を呼び出す）
      const originalBasename = path.basename;
      const originalExtname = path.extname;
      mockPathBasename = jest.spyOn(path, 'basename').mockImplementation(originalBasename);
      mockPathExtname = jest.spyOn(path, 'extname').mockImplementation(originalExtname);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return a file successfully', async () => {
      const filename = 'test.jpg';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.jpg');

      await controller.getFile(filename, mockReply);

      expect(fileService.fileExists).toHaveBeenCalledWith('/files/courses/test.jpg');
      expect(fileService.getFilePath).toHaveBeenCalledWith('/files/courses/test.jpg');
      expect(mockReadFile).toHaveBeenCalled();
      expect(mockReply.type).toHaveBeenCalledWith('image/jpeg');
      expect(mockReply.send).toHaveBeenCalledWith(expect.any(Buffer));
    });

    it('should throw NotFoundException when file does not exist', async () => {
      const filename = 'nonexistent.jpg';
      fileService.fileExists.mockResolvedValue(false);

      await expect(controller.getFile(filename, mockReply)).rejects.toThrow(NotFoundException);
      await expect(controller.getFile(filename, mockReply)).rejects.toThrow('File not found');
    });

    it('should sanitize filename to prevent path traversal', async () => {
      const maliciousFilename = '../../../etc/passwd';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/passwd');

      await controller.getFile(maliciousFilename, mockReply);

      expect(mockPathBasename).toHaveBeenCalledWith(maliciousFilename);
      expect(fileService.fileExists).toHaveBeenCalledWith('/files/courses/passwd');
    });

    it('should set correct content type for .jpg files', async () => {
      const filename = 'test.jpg';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.jpg');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('image/jpeg');
    });

    it('should set correct content type for .jpeg files', async () => {
      const filename = 'test.jpeg';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.jpeg');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('image/jpeg');
    });

    it('should set correct content type for .png files', async () => {
      const filename = 'test.png';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.png');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('image/png');
    });

    it('should set correct content type for .gif files', async () => {
      const filename = 'test.gif';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.gif');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('image/gif');
    });

    it('should set correct content type for .webp files', async () => {
      const filename = 'test.webp';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.webp');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('image/webp');
    });

    it('should set default content type for unknown extensions', async () => {
      const filename = 'test.unknown';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.unknown');

      await controller.getFile(filename, mockReply);

      expect(mockReply.type).toHaveBeenCalledWith('application/octet-stream');
    });

    it('should handle errors when getting a file', async () => {
      const filename = 'test.jpg';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.jpg');
      const error = new Error('File read error');
      mockReadFile.mockRejectedValue(error);

      await expect(controller.getFile(filename, mockReply)).rejects.toThrow('File read error');
    });

    it('should handle non-Error objects when getting a file', async () => {
      const filename = 'test.jpg';
      fileService.fileExists.mockResolvedValue(true);
      fileService.getFilePath.mockReturnValue('/path/to/files/courses/test.jpg');
      const error = { message: 'String error' };
      mockReadFile.mockRejectedValue(error);

      await expect(controller.getFile(filename, mockReply)).rejects.toEqual(error);
    });
  });
});
