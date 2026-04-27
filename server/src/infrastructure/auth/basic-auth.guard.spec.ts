import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { BasicAuthGuard } from './basic-auth.guard';

describe('BasicAuthGuard', () => {
  let guard: BasicAuthGuard;
  let mockExecutionContext: jest.Mocked<ExecutionContext>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BasicAuthGuard],
    }).compile();

    guard = module.get<BasicAuthGuard>(BasicAuthGuard);

    // 環境変数をリセット
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn(),
        getResponse: jest.fn().mockReturnValue({
          header: jest.fn(),
        }),
      }),
    } as any;
  });

  afterEach(() => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
  });

  describe('canActivate', () => {
    it('should throw UnauthorizedException when authorization header is missing', () => {
      const request = {
        headers: {},
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      expect(() => guard.canActivate(mockExecutionContext)).toThrow(UnauthorizedException);
      expect(() => guard.canActivate(mockExecutionContext)).toThrow(
        'Basic authentication required',
      );
      expect(mockResponse.header).toHaveBeenCalledWith(
        'WWW-Authenticate',
        'Basic realm="Admin Area"',
      );
    });

    it('should throw UnauthorizedException when authorization header does not start with Basic', () => {
      const request = {
        headers: {
          authorization: 'Bearer token123',
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      expect(() => guard.canActivate(mockExecutionContext)).toThrow(UnauthorizedException);
      expect(() => guard.canActivate(mockExecutionContext)).toThrow(
        'Basic authentication required',
      );
      expect(mockResponse.header).toHaveBeenCalledWith(
        'WWW-Authenticate',
        'Basic realm="Admin Area"',
      );
    });

    it('should throw UnauthorizedException when ADMIN_PASSWORD is not configured', () => {
      process.env.ADMIN_PASSWORD = '';
      const request = {
        headers: {
          authorization: 'Basic ' + Buffer.from('admin:password').toString('base64'),
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      expect(() => guard.canActivate(mockExecutionContext)).toThrow(UnauthorizedException);
      expect(() => guard.canActivate(mockExecutionContext)).toThrow(
        'Admin authentication is not configured',
      );
      expect(mockResponse.header).toHaveBeenCalledWith(
        'WWW-Authenticate',
        'Basic realm="Admin Area"',
      );
    });

    it('should throw UnauthorizedException when password is invalid', () => {
      process.env.ADMIN_USERNAME = 'admin';
      process.env.ADMIN_PASSWORD = 'correct-password';
      const request = {
        headers: {
          authorization: 'Basic ' + Buffer.from('admin:wrong-password').toString('base64'),
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      expect(() => guard.canActivate(mockExecutionContext)).toThrow(UnauthorizedException);
      expect(() => guard.canActivate(mockExecutionContext)).toThrow('Invalid credentials');
      expect(mockResponse.header).toHaveBeenCalledWith(
        'WWW-Authenticate',
        'Basic realm="Admin Area"',
      );
    });

    it('should throw UnauthorizedException when username is invalid', () => {
      process.env.ADMIN_USERNAME = 'admin';
      process.env.ADMIN_PASSWORD = 'correct-password';
      const request = {
        headers: {
          authorization: 'Basic ' + Buffer.from('wrong-user:correct-password').toString('base64'),
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      expect(() => guard.canActivate(mockExecutionContext)).toThrow(UnauthorizedException);
      expect(() => guard.canActivate(mockExecutionContext)).toThrow('Invalid credentials');
      expect(mockResponse.header).toHaveBeenCalledWith(
        'WWW-Authenticate',
        'Basic realm="Admin Area"',
      );
    });

    it('should return true when credentials are valid with default username', () => {
      process.env.ADMIN_PASSWORD = 'correct-password';
      const request = {
        headers: {
          authorization: 'Basic ' + Buffer.from('admin:correct-password').toString('base64'),
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockResponse.header).not.toHaveBeenCalled();
    });

    it('should return true when credentials are valid with custom username', () => {
      process.env.ADMIN_USERNAME = 'custom-admin';
      process.env.ADMIN_PASSWORD = 'correct-password';
      const request = {
        headers: {
          authorization: 'Basic ' + Buffer.from('custom-admin:correct-password').toString('base64'),
        },
      };
      const mockResponse = {
        header: jest.fn(),
      };
      mockExecutionContext.switchToHttp.mockReturnValue({
        getRequest: () => request,
        getResponse: () => mockResponse,
      } as any);

      const result = guard.canActivate(mockExecutionContext);

      expect(result).toBe(true);
      expect(mockResponse.header).not.toHaveBeenCalled();
    });
  });
});
