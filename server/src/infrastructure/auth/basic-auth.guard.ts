import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Injectable()
export class BasicAuthGuard implements CanActivate {
  private readonly logger = new Logger(BasicAuthGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse<FastifyReply>();
    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Basic ')) {
      this.logger.warn('Basic authentication header not found');
      // WWW-Authenticateヘッダーを設定してブラウザにBasic認証ダイアログを表示させる
      response.header('WWW-Authenticate', 'Basic realm="Admin Area"');
      throw new UnauthorizedException('Basic authentication required');
    }

    // Basic認証のヘッダーをデコード
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('utf-8');
    const [username, password] = credentials.split(':');

    // 環境変数から認証情報を取得
    const validUsername = process.env.ADMIN_USERNAME || 'admin';
    const validPassword = process.env.ADMIN_PASSWORD;

    if (!validPassword) {
      this.logger.error('Admin password is not configured');
      response.header('WWW-Authenticate', 'Basic realm="Admin Area"');
      throw new UnauthorizedException('Admin authentication is not configured');
    }

    if (username !== validUsername || password !== validPassword) {
      this.logger.warn(`Invalid admin credentials attempt - username: ${username}`);
      response.header('WWW-Authenticate', 'Basic realm="Admin Area"');
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.debug('Basic authentication successful');
    return true;
  }
}
