import { Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';
import { PrismaModule } from './infrastructure/persistence/prisma.module';
import { AuthModule } from './auth.module';
import { CategoryModule } from './category.module';
import { StoreModule } from './store.module';
import { CourseModule } from './course.module';
import { EmployeeModule } from './employee.module';
import { ScheduleModule } from './schedule.module';
import { SessionModule } from './session.module';
import { GeneralModule } from './general.module';
import { ReservationModule } from './reservation.module';
import { MailTemplateModule } from './mail-template.module';
import { FileModule } from './file.module';
import { BatchModule } from './batch/batch.module';
import { AdminModule } from './presentation/admin/admin.module';
import { HolidayModule } from './holiday.module';

// ログディレクトリの設定
const logsDir = process.env.LOGS_DIR || path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// generalエンドポイントかどうかを判定する関数
const isGeneralEndpoint = (message: unknown): boolean => {
  if (typeof message !== 'string') return false;
  // generalエンドポイントのパターンをチェック
  // パスに /general が含まれているか、GeneralController や GeneralStoresController からのログか
  return (
    /\/general/.test(message) ||
    /GeneralController|GeneralStoresController/.test(message) ||
    /general\.log|general\.usecase/i.test(message)
  );
};

// generalログ用のフィルター
const generalFilter = winston.format((info) => {
  const message = typeof info.message === 'string' ? info.message : String(info.message);
  if (isGeneralEndpoint(message)) {
    return info;
  }
  return false;
});

// APIログ用のフィルター（general以外）
const apiFilter = winston.format((info) => {
  // エラーログは常に含める
  if (info.level === 'error') {
    return info;
  }
  // generalエンドポイントでない場合のみ
  const message = typeof info.message === 'string' ? info.message : String(info.message);
  if (!isGeneralEndpoint(message)) {
    return info;
  }
  return false;
});

@Module({
  imports: [
    WinstonModule.forRoot({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json(),
      ),
      defaultMeta: { service: 'trial-master-server' },
      transports: [
        // コンソール出力
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.colorize(),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
              return `${timestamp} [${level}]: ${message} ${
                Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''
              }`;
            }),
          ),
        }),
        // ファイル出力（全ログ）
        new winston.transports.File({
          filename: path.join(logsDir, 'combined.log'),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
        }),
        // generalエンドポイント用のログファイル
        new winston.transports.File({
          filename: path.join(logsDir, 'general.log'),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
          format: winston.format.combine(
            generalFilter(),
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.errors({ stack: true }),
            winston.format.splat(),
            winston.format.json(),
          ),
        }),
        // APIエンドポイント用のログファイル（general以外）
        new winston.transports.File({
          filename: path.join(logsDir, 'api.log'),
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
          format: winston.format.combine(
            apiFilter(),
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
            winston.format.errors({ stack: true }),
            winston.format.splat(),
            winston.format.json(),
          ),
        }),
        // エラーログのみ（全エンドポイント）
        new winston.transports.File({
          filename: path.join(logsDir, 'error.log'),
          level: 'error',
          maxsize: 10 * 1024 * 1024, // 10MB
          maxFiles: 5,
        }),
      ],
    }),
    PrismaModule,
    AuthModule,
    CategoryModule,
    StoreModule,
    CourseModule,
    EmployeeModule,
    ScheduleModule,
    SessionModule,
    GeneralModule,
    ReservationModule,
    MailTemplateModule,
    FileModule,
    BatchModule,
    AdminModule,
    HolidayModule,
  ],
})
export class AppModule {}
