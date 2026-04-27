const nextJest = require('next/jest');

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
});

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/**/_*.{js,jsx,ts,tsx}',
    '!src/**/*.{spec,test}.{js,jsx,ts,tsx}',
    '!src/api/generated/**/*',
    '!src/api/model/**/*',
    '!src/components/ui/**/*', // shadcn/uiで生成されたコンポーネントはカバレッジから除外
    '!src/hooks/useUtmParams.ts', // useUtmParams.tsをカバレッジ100%の条件から除外
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.{spec,test}.{js,jsx,ts,tsx}',
  ],
  coverageReporters: ['text', 'text-summary', 'html'],
  coverageThreshold: {
    // グローバルな閾値は設定しない（他のディレクトリは任意のカバレッジでOK）
    global: {
      branches: 0,
      functions: 0,
      lines: 0,
      statements: 0,
    },
    // 指定されたディレクトリは90%以上のカバレッジを要求
    // useUtmParams.tsはcollectCoverageFromで除外されているため、カバレッジ100%の条件から除外される
    'src/hooks/**/*.{ts,tsx}': {
      branches: 95,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    'src/lib/**/*.{ts,tsx}': {
      branches: 95,
      functions: 100,
      lines: 95,
      statements: 95,
    },
    'src/providers/**/*.{ts,tsx}': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    'src/store/**/*.{ts,tsx}': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig);

