import { Logger } from '@nestjs/common';

export const AppConfig = {
  schedule: {
    generateMonthsAhead: process.env.GENERATE_MONTHS_AHEAD
      ? parseInt(process.env.GENERATE_MONTHS_AHEAD, 10)
      : 3, // N months to generate sessions ahead
  },
  admin: {
    path: process.env.ADMIN_PATH || 'x7k9m2p-internal-panel',
    basePath: process.env.ADMIN_BASE_PATH || '',
  },
};

const configLogger = new Logger('AppConfig');

/**
 * JWT設定を取得する
 * 本番環境ではJWT_SECRET環境変数が必須
 */
export function getJwtConfig() {
  const secret = process.env.JWT_SECRET;
  const nodeEnv = process.env.NODE_ENV;

  if (!secret) {
    if (nodeEnv === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production');
    }
    // 開発環境でのみデフォルト値を使用（警告を出力）
    configLogger.warn('JWT_SECRET is not set. Using default secret for development only.');
  }

  return {
    secret: secret || 'dev-secret-do-not-use-in-production',
    expiresIn: process.env.JWT_EXPIRATION || '7d',
  };
}
