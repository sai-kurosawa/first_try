import { Logger } from '@nestjs/common';
import { AppConfig, getJwtConfig } from './app.config';

describe('AppConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should have schedule configuration with default value', () => {
    delete process.env.GENERATE_MONTHS_AHEAD;
    expect(AppConfig.schedule).toBeDefined();
    expect(AppConfig.schedule.generateMonthsAhead).toBe(3);
  });

  it('should use GENERATE_MONTHS_AHEAD environment variable when set', () => {
    // モジュールを再読み込みして環境変数を反映させる
    delete require.cache[require.resolve('./app.config')];
    process.env.GENERATE_MONTHS_AHEAD = '6';
    const { AppConfig: ReloadedAppConfig } = require('./app.config');
    expect(ReloadedAppConfig.schedule.generateMonthsAhead).toBe(6);
    // 元のモジュールを復元
    delete require.cache[require.resolve('./app.config')];
    require('./app.config');
  });

  it('should have admin configuration with default path', () => {
    delete process.env.ADMIN_PATH;
    expect(AppConfig.admin).toBeDefined();
    expect(AppConfig.admin.path).toBe('x7k9m2p-internal-panel');
  });

  it('should use ADMIN_PATH environment variable when set', () => {
    // モジュールを再読み込みして環境変数を反映させる
    delete require.cache[require.resolve('./app.config')];
    process.env.ADMIN_PATH = 'custom-admin-path';
    const { AppConfig: ReloadedAppConfig } = require('./app.config');
    expect(ReloadedAppConfig.admin.path).toBe('custom-admin-path');
    // 元のモジュールを復元
    delete require.cache[require.resolve('./app.config')];
    require('./app.config');
  });
});

describe('getJwtConfig', () => {
  const originalEnv = process.env;
  let loggerWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
    loggerWarnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('should return config with secret from environment variable', () => {
    process.env.JWT_SECRET = 'my-secret-key';
    process.env.JWT_EXPIRATION = '1d';

    const config = getJwtConfig();

    expect(config.secret).toBe('my-secret-key');
    expect(config.expiresIn).toBe('1d');
  });

  it('should throw error in production when JWT_SECRET is not set', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';

    expect(() => getJwtConfig()).toThrow(
      'JWT_SECRET environment variable is required in production',
    );
  });

  it('should use default secret in development when JWT_SECRET is not set', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'development';

    const config = getJwtConfig();

    expect(config.secret).toBe('dev-secret-do-not-use-in-production');
    expect(loggerWarnSpy).toHaveBeenCalledWith(
      'JWT_SECRET is not set. Using default secret for development only.',
    );
  });

  it('should use default expiration when JWT_EXPIRATION is not set', () => {
    process.env.JWT_SECRET = 'my-secret-key';
    delete process.env.JWT_EXPIRATION;

    const config = getJwtConfig();

    expect(config.expiresIn).toBe('7d');
  });
});
