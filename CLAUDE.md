# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TRIAL MASTER is a multi-tenant SaaS application for reservation management with:
- **Backend**: NestJS with DDD (Domain-Driven Design) architecture, Prisma ORM, PostgreSQL
- **Frontend**: Next.js 14 (App Router), TypeScript, Zustand, TanStack Query, shadcn/ui
- **Infrastructure**: Docker Compose, Nginx, Let's Encrypt
- **Multi-tenancy**: Organization-based with dynamic routing (`[organizationCode]`)

## Common Commands

### Root Directory
```bash
# Install all dependencies (must install in each directory separately - no workspaces)
cd client && npm install
cd ../server && npm install

# Run all checks (lint, format, type-check, test)
npm run check

# Start development environment with Docker
docker compose up -d
```

### Client (`/client`)
```bash
# Development server (http://localhost:3000)
npm run dev

# Generate API client from OpenAPI spec (requires server running)
npm run generate:api

# Testing
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:cov          # With coverage

# Code quality
npm run lint              # ESLint with auto-fix
npm run format            # Prettier
npm run type-check        # TypeScript
```

### Server (`/server`)
```bash
# Development server (http://localhost:3001)
npm run start:dev

# Database operations
npm run prisma:generate   # Generate Prisma client (can run locally for editor support)
docker exec trial-master-server npm run prisma:migrate    # Create and apply migration (must run in container)
docker exec trial-master-server npm run prisma:studio     # Open Prisma Studio GUI

# Testing
npm run test              # Run all tests
npm run test:watch        # Watch mode
npm run test:cov          # With coverage

# Code quality
npm run lint              # ESLint with auto-fix
npm run format            # Prettier
npm run type-check        # TypeScript
```

### Database Migrations
```bash
# Create a new migration after editing schema.prisma
# Must be run inside the Docker container (requires DB connection)
docker exec trial-master-server npx prisma migrate dev --name add_new_field

# After migration, generate Prisma client locally for editor support
cd server
npm run prisma:generate
```

### Running Single Tests
```bash
# Client
cd client
npm test -- path/to/test.spec.ts
npm test -- --testNamePattern="test name"

# Server
cd server
npm test -- path/to/test.spec.ts
npm test -- --testNamePattern="test name"
```

## Architecture

### Backend: DDD (Domain-Driven Design) with Onion Architecture

The server follows a strict layered architecture:

```
server/src/
├── domain/              # Core business logic (no external dependencies)
│   ├── */entity.ts      # Entities with business logic
│   ├── */repository.ts  # Repository interfaces (using Symbols for DI)
│   └── */*.vo.ts        # Value Objects (Email, Password, etc.)
├── application/         # Use cases and orchestration
│   ├── */dto/           # Data Transfer Objects with validation
│   └── */*.usecase.ts   # One use case per file
├── infrastructure/      # External implementations
│   ├── persistence/     # Repository implementations using Prisma
│   ├── auth/            # JWT guards, authentication
│   └── mail/            # Mail service (SendGrid/SMTP)
└── presentation/        # HTTP layer
    └── rest/            # Controllers (thin layer, delegates to use cases)
```

**Key Principles:**
- **Dependency Rule**: Outer layers depend on inner layers, never the reverse
- **Domain Layer**: Pure TypeScript, no framework dependencies, contains business rules
- **Immutability**: Entities return new instances on state changes
- **Value Objects**: Self-validating (Email, Password, EmployeeName)
- **Repository Pattern**: Interfaces in domain, implementations in infrastructure using Prisma

**Example Flow:**
```
HTTP Request
  → Controller (Presentation)
  → UseCase (Application)
  → Domain Service / Repository Interface (Domain)
  → Repository Implementation (Infrastructure)
  → Prisma → PostgreSQL
```

**Multi-tenancy:**
- All authenticated endpoints validate `organizationCode`
- Database queries filter by `organizationId`
- Use `StoreAccessService` to check user's store permissions
- Guards: `JwtAuthGuard` + `OrganizationGuard`

**Testing Strategy (Coverage Thresholds):**
- **Domain Layer**: 100% (highest priority - core business logic)
- **Application Layer**: 80% (use cases)
- **Infrastructure Layer**: 80% (repository implementations)
- **Presentation Layer**: Excluded (thin layer)
- Controllers, DTOs, modules, and `main.ts` are excluded from coverage

### Frontend: Next.js App Router with Feature-based Structure

```
client/src/
├── app/[organizationCode]/          # Dynamic routing for multi-tenancy
│   ├── [storeCode]/                 # Public booking pages
│   └── manage/                      # Admin management pages
├── components/
│   ├── ui/                          # shadcn/ui components (auto-generated)
│   ├── common/                      # Shared app components
│   └── [feature]/                   # Feature-specific components
├── api/
│   ├── generated/                   # Auto-generated API clients (Orval)
│   └── model/                       # API models
├── store/                           # Zustand stores
├── hooks/                           # Custom React hooks
├── lib/                             # Utilities and configurations
└── providers/                       # React context providers
```

**Key Patterns:**
- **State Management**: Zustand for global state (auth, organization)
- **Data Fetching**: TanStack Query with auto-generated API clients
- **Forms**: react-hook-form + zod validation
- **Styling**: Tailwind CSS with shadcn/ui components
- **API Calls**: Generated from OpenAPI spec (`npm run generate:api`)
- All API calls must include `organizationCode` in the path

### API Client Generation

The frontend uses Orval to auto-generate TypeScript API clients from the backend's OpenAPI spec:

1. Start the backend server (exposes Swagger at `/api`)
2. Run `npm run generate:api` in client directory
3. Generated files appear in `src/api/generated/`
4. Use generated hooks with TanStack Query

Configuration: `client/orval.config.ts`

## Important Conventions

### Logging (Server)

**Never use `console.log`.** Always use NestJS Logger:

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MyService {
  private readonly logger = new Logger(MyService.name);

  someMethod() {
    this.logger.log('Info message');
    this.logger.warn('Warning message');
    this.logger.error('Error message', error.stack);
    this.logger.debug('Debug info'); // Only when LOG_LEVEL=debug
  }
}
```

Logs are written to:
- Console (Docker stdout)
- Files: `combined.log`, `general.log`, `api.log`, `error.log`
- Location: `/app/logs/` (Docker volume in dev, `./data/logs/` in production)

### Adding New Features

When adding a new domain feature:

1. **Domain Layer** (create first):
   - Entity: `domain/[feature]/[feature].entity.ts`
   - Repository interface: `domain/[feature]/[feature].repository.ts`
   - Value Objects if needed: `domain/[feature]/*.vo.ts`
   - Tests: `domain/[feature]/*.spec.ts`

2. **Application Layer**:
   - DTOs: `application/[feature]/dto/[feature].dto.ts`
   - Use cases: `application/[feature]/[action]-[feature].usecase.ts`
   - Tests: `application/[feature]/*.spec.ts`

3. **Infrastructure Layer**:
   - Repository implementation: `infrastructure/persistence/[feature].repository.impl.ts`
   - Update Prisma schema: `server/prisma/schema.prisma`
   - Run migration: `docker exec trial-master-server npx prisma migrate dev --name add_[feature]`
   - Generate client locally: `cd server && npm run prisma:generate` (for editor support)

4. **Presentation Layer**:
   - Controller: `presentation/rest/[feature].controller.ts`
   - Add to module: `[feature].module.ts`
   - Import in `app.module.ts`

5. **Frontend**:
   - Components: `client/src/components/[feature]/`
   - Generate API client: `npm run generate:api`
   - Add routes in `app/[organizationCode]/manage/[feature]/`

### Working with Entities

Entities are immutable and use static factory methods:

```typescript
// Creating new entity
const employee = Employee.create({
  name: EmployeeName.create('John Doe'),
  email: Email.create('john@example.com'),
  password: await Password.create('secret123'),
  organizationId: 'org-123',
  isActive: true,
});

// Reconstituting from database
const employee = Employee.reconstitute({
  id: 'emp-123',
  name: EmployeeName.create('John Doe'),
  // ... existing properties
});

// Updating (returns new instance)
const updatedEmployee = employee.updatePassword(newPassword);
```

### Value Objects

Always use Value Objects for validated data:

```typescript
// Email - auto-validates format and normalizes
const email = Email.create('user@example.com');

// Password - async hashing with bcrypt
const password = await Password.create('plaintext');
const isValid = await password.compare('plaintext');

// Password from existing hash
const password = Password.createFromHash(hashedValue);
```

### Repository Usage

Repositories abstract database operations:

```typescript
// In use case
const [items, total] = await this.repository.findAllByOrganizationId(
  organizationId,
  {
    skip: 0,
    take: 10,
    filter: { name: 'search term', isActive: true },
    orderBy: { createdAt: 'desc' },
  }
);
```

### Dependency Injection

Use Symbol-based injection for domain interfaces:

```typescript
// In domain layer
export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

// In module
providers: [
  {
    provide: CATEGORY_REPOSITORY,
    useClass: CategoryRepositoryImpl,
  },
]

// In use case
constructor(
  @Inject(CATEGORY_REPOSITORY)
  private readonly repository: CategoryRepository,
) {}
```

## Docker and Deployment

### Important Notes on Docker

- **DO NOT use npm workspaces** - Docker builds require independent `package.json` files in `client/` and `server/`
- CI/CD builds with `context: ./client` and `context: ./server` separately
- Each directory must have its own `package-lock.json`

### Environment Variables

- Development: Managed in `docker-compose.yml`
- Production: Injected via GitHub Actions secrets
- `.env` files are gitignored - use `.env.example` as template

### Deployment

GitHub Actions CI/CD:
- **CI** (`.github/workflows/ci.yml`): Runs on PR/push - lint, test, build
- **Deploy**: Automatic on merge to `main`/`develop`
  - Builds Docker images
  - Pushes to GitHub Container Registry (GHCR)
  - SSH to VPS and pulls/restarts containers

## Testing Guidelines

### Server Tests

Focus on business logic:
- **Domain Layer**: 100% coverage required - test all business rules
- **Application Layer**: 80% coverage - test use case orchestration
- **Infrastructure Layer**: 80% coverage - test repository implementations
- **Presentation Layer**: No tests needed (thin layer)

Mock external dependencies:
```typescript
const mockRepository = {
  create: jest.fn(),
  findById: jest.fn(),
};

// In test
beforeEach(() => {
  useCase = new CreateCategoryUseCase(mockRepository, mockStoreAccessService);
});
```

### Client Tests

Focus on complex logic:
- Custom hooks with business logic
- Utility functions
- Form validation and interactions
- Store logic

Use React Testing Library:
```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
```

## Batch Processing

Batch jobs are executed as CLI commands via `docker exec` (no HTTP endpoint):

```bash
# Send reminder emails
docker exec trial-master-server node dist/batch-runner.js send-reminder-mail

# Generate sessions from schedules
docker exec trial-master-server node dist/batch-runner.js create-sessions

# Cleanup unused files (dry-run: list only)
docker exec trial-master-server node dist/batch-runner.js cleanup-unused-files

# Cleanup unused files (actually move files)
docker exec trial-master-server node dist/batch-runner.js cleanup-unused-files --no-dry-run
```

Results are output as JSON to stdout. Exit code 0 on success, 1 on failure.

## Multi-tenancy Implementation

Every request in the system is scoped to an organization:

1. **Routes**: Include `[organizationCode]` in URL path
2. **Guards**: `JwtAuthGuard` + `OrganizationGuard` validate organization access
3. **Database**: All queries filter by `organizationId`
4. **Store Access**: Use `StoreAccessService` to check user's store permissions

Example controller:
```typescript
@Controller(':organizationCode/manage/categories')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class CategoryController {
  // Request includes organization context
  async create(@Req() req: RequestWithOrganization) {
    const organizationId = req.user.organizationId; // From JWT
    const organizationCode = req.organization.code; // From guard
  }
}
```

## PR作成前の必須チェック

PRを作成する前に、以下のチェックを必ず実行し、すべてパスすることを確認する。

### 1. 全体チェック（lint, format, type-check, test）

```bash
npm run check
```

このコマンドはclient・serverそれぞれで以下を順に実行する：
- Prettier（フォーマット）
- TypeScript型チェック
- ESLint
- 全テスト実行

**重要**: `npm run check` 実行後にPrettierによるフォーマット変更が発生する場合がある。実行後は必ず `git status` で未コミットの変更を確認し、変更があればコミットしてからpush/PR作成すること。

### 2. カバレッジ閾値の確認

```bash
# Server
cd server && npm run test:cov

# Client
cd client && npm run test:cov
```

以下の閾値を下回るとCIが失敗する：

**Server (`server/jest.config.js`)**:
| レイヤー | branches | functions | lines | statements |
|---|---|---|---|---|
| Domain (`src/domain/**`) | 100% | 100% | 100% | 100% |
| Application (`src/application/**`) | 80% | 80% | 80% | 80% |
| Infrastructure (`src/infrastructure/**`) | 80% | 80% | 80% | 80% |
| グローバル | 80% | 80% | 80% | 80% |

**Client (`client/jest.config.js`)**:
| ディレクトリ | branches | functions | lines | statements |
|---|---|---|---|---|
| `src/hooks/**` | 95% | 100% | 95% | 95% |
| `src/lib/**` | 95% | 100% | 95% | 95% |
| `src/providers/**` | 100% | 100% | 100% | 100% |
| `src/store/**` | 100% | 100% | 100% | 100% |

新しいコードを追加・変更した場合は、対応するテストを書いてこれらの閾値を維持すること。

## Common Pitfalls

1. **Don't bypass layers** - Always go through use cases, never call repositories from controllers
2. **Don't use console.log** - Use Logger with proper context
3. **Don't commit .env files** - They're gitignored for security
4. **Don't forget organizationId filter** - All DB queries must scope to organization
5. **Don't modify entities directly** - Use immutable patterns, return new instances
6. **Don't skip Value Object validation** - Always use `Email.create()`, never direct construction
7. **Don't use npm workspaces** - Breaks Docker builds (each service needs independent package.json)

## Key Files

- `server/prisma/schema.prisma` - Database schema
- `client/orval.config.ts` - API client generation config
- `docker-compose.yml` - Development environment
- `docker-compose.prod.yml` - Production environment
- `.github/workflows/ci.yml` - CI/CD pipeline
- `server/src/app.module.ts` - Root NestJS module
- `client/src/app/layout.tsx` - Root Next.js layout
