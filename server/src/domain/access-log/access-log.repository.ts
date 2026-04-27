import { AccessLog } from './access-log.entity';

export interface AccessLogRepository {
  create(accessLog: AccessLog): Promise<void>;
}

export const ACCESS_LOG_REPOSITORY = Symbol('ACCESS_LOG_REPOSITORY');
