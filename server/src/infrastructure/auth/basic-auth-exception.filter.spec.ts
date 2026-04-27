import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';
import { BasicAuthExceptionFilter } from './basic-auth-exception.filter';
import { FastifyReply } from 'fastify';

describe('BasicAuthExceptionFilter', () => {
  let filter: BasicAuthExceptionFilter;
  let mockReply: jest.Mocked<FastifyReply>;
  let mockArgumentsHost: jest.Mocked<ArgumentsHost>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BasicAuthExceptionFilter],
    }).compile();

    filter = module.get<BasicAuthExceptionFilter>(BasicAuthExceptionFilter);

    mockReply = {
      header: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    } as any;

    mockArgumentsHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockReply,
        getRequest: () => ({
          url: '/admin/organizations',
        }),
      }),
    } as any;
  });

  it('should set WWW-Authenticate header for /admin paths', () => {
    const exception = new UnauthorizedException('Basic authentication required');

    filter.catch(exception, mockArgumentsHost);

    expect(mockReply.header).toHaveBeenCalledWith('WWW-Authenticate', 'Basic realm="Admin Area"');
    expect(mockReply.status).toHaveBeenCalledWith(401);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Basic authentication required',
      error: 'Unauthorized',
    });
  });

  it('should not set WWW-Authenticate header for non-admin paths', () => {
    mockArgumentsHost.switchToHttp.mockReturnValue({
      getResponse: () => mockReply,
      getRequest: () => ({
        url: '/api/organizations',
      }),
    } as any);

    const exception = new UnauthorizedException('Unauthorized');

    filter.catch(exception, mockArgumentsHost);

    expect(mockReply.header).not.toHaveBeenCalled();
    expect(mockReply.status).toHaveBeenCalledWith(401);
    expect(mockReply.send).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Unauthorized',
      error: 'Unauthorized',
    });
  });

  it('should handle exception with different status code', () => {
    const exception = new UnauthorizedException('Invalid credentials');

    filter.catch(exception, mockArgumentsHost);

    expect(mockReply.header).toHaveBeenCalledWith('WWW-Authenticate', 'Basic realm="Admin Area"');
    expect(mockReply.status).toHaveBeenCalledWith(401);
  });
});
