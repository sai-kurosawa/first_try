module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!main.ts',
    '!**/*.module.ts',
    '!**/*.controller.ts',
    '!**/common/store-access.service.ts', // インターフェースとユーティリティ関数のみのため除外
    '!**/dto/**/*.dto.ts', // DTOファイルはデータ転送オブジェクトのため除外
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  coverageReporters: [['text', { maxCols: 200 }], 'text-summary', 'html'],
  coverageThreshold: {
    // Domain層: 最高優先度（ビジネスロジックの核心）- 全て100%
    'src/domain/**/*.ts': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    // Application層: 高優先度（ビジネスロジックのオーケストレーション）- 80%以上
    'src/application/**/*.ts': {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // Infrastructure層: 中優先度（技術的実装）- 80%以上
    'src/infrastructure/**/*.ts': {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
    // グローバル閾値: 全体の最低ライン（Infrastructure層の閾値に合わせる）
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/domain/$1',
    '^@application/(.*)$': '<rootDir>/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/infrastructure/$1',
    '^@presentation/(.*)$': '<rootDir>/presentation/$1',
  },
};
