import { ExceptionFilter, Catch, ArgumentsHost, UnauthorizedException } from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch(UnauthorizedException)
export class BasicAuthExceptionFilter implements ExceptionFilter {
  catch(exception: UnauthorizedException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest();
    const status = exception.getStatus();

    // /admin パスの場合のみWWW-Authenticateヘッダーを設定
    if (request.url?.startsWith('/admin')) {
      response.header('WWW-Authenticate', 'Basic realm="Admin Area"');
    }

    response.status(status).send({
      statusCode: status,
      message: exception.message,
      error: 'Unauthorized',
    });
  }
}
