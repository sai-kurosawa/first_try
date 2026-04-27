# TRIAL MASTER を用いた TypeScript / Next.js / NestJS 機能別学習カリキュラム

このドキュメントは、本リポジトリの実コードを教材に TypeScript・Next.js（App Router）・NestJS（DDD 層）を段階的に理解するためのカリキュラムです。予約機能だけを最短で追う場合は [laravel-to-trialmaster-learning-roadmap.md](./laravel-to-trialmaster-learning-roadmap.md) と併用してください。

## 学習の進め方（共通）

- **1機能につき**: フロントの `page.tsx` → 生成 API（`client/src/api/generated/`）→ コントローラ（`server/src/presentation/rest/`）→ ユースケース（`server/src/application/**/`）→ ドメイン（`server/src/domain/**/`）→ 実装（`server/src/infrastructure/persistence/*.repository.impl.ts`）→ `server/prisma/schema.prisma` の順で追う。
- **マルチテナント**: 管理系 API は URL の `organizationCode` と JWT の `organizationId` でスコープされる。読むときは「どこで絞り込みしているか」を必ず確認する（ルートの [CLAUDE.md](../CLAUDE.md) の Multi-tenancy 節）。

```mermaid
flowchart LR
  subgraph client [Next.js_Client]
    Page[page.tsx]
    Gen[Orval_generated_hooks]
    Page --> Gen
  end
  subgraph server [NestJS_Server]
    Ctrl[Controller]
    UC[UseCase]
    RepoI[Repository_interface]
    RepoImpl[Repository_impl]
    Prisma[Prisma]
    Ctrl --> UC --> RepoI --> RepoImpl --> Prisma
  end
  Gen -->|HTTP| Ctrl
```

---

## Phase 0: TypeScript をこのリポジトリで捉える（1〜3日）

| テーマ | 読む場所 | 到達目標 |
|--------|----------|----------|
| プロジェクト別 TS 設定 | [client/tsconfig.json](../client/tsconfig.json), [server/tsconfig.json](../server/tsconfig.json) | `strict` や path の意図が分かる |
| ドメインでの型と不変性 | 例: [server/src/domain/employee/employee.entity.ts](../server/src/domain/employee/employee.entity.ts) ほか `*.entity.ts` | ファクトリ・`reconstitute`・更新で新インスタンスを返す理由を説明できる |
| 値オブジェクト | `*.vo.ts` under `server/src/domain/**` | バリデーションをコンストラクタ付近に閉じるパターンを理解する |
| テストでの TS | `*.spec.ts` in `server/src/domain/**`, `server/src/application/**` | モックの型付けの見方が分かる |

**演習案**: 任意の Entity の public メソッドを読み、どのプロパティがいつ不変かを箇条書きにする。

### Phase 0 チェックリスト

- [ ] [client/tsconfig.json](../client/tsconfig.json) を読んだ
- [ ] [server/tsconfig.json](../server/tsconfig.json) を読んだ
- [ ] 代表的な Entity を1つ以上読んだ（例: [employee.entity.ts](../server/src/domain/employee/employee.entity.ts), [reservation.entity.ts](../server/src/domain/reservation/reservation.entity.ts)）
- [ ] 値オブジェクトを1つ以上読んだ（例: [email.vo.ts](../server/src/domain/employee/email.vo.ts), [password.vo.ts](../server/src/domain/employee/password.vo.ts)）
- [ ] `domain` または `application` の `*.spec.ts` を1つ以上読んだ

---

## Phase 1: スタック全体とエントリポイント（1〜2日）

| テーマ | 読む場所 | 到達目標 |
|--------|----------|----------|
| サーバ起動とモジュール束ね | [server/src/main.ts](../server/src/main.ts), [server/src/app.module.ts](../server/src/app.module.ts) | `AppModule` に並ぶ機能モジュール名と、機能一覧が対応すると分かる |
| クライアントのルート | [client/src/app/layout.tsx](../client/src/app/layout.tsx), [client/src/app/[organizationCode]/](../client/src/app/[organizationCode]/) | 動的セグメント `[organizationCode]` / `[storeCode]` の意味を説明できる |
| API クライアント生成 | [client/orval.config.ts](../client/orval.config.ts), `npm run generate:api`（手順は [CLAUDE.md](../CLAUDE.md)） | OpenAPI から hook が生える流れを説明できる |

**モジュールとドメインの対応（学習マップ）**: [app.module.ts](../server/src/app.module.ts) の `imports` が学習単位の目安 — `Auth`, `Category`, `Store`, `Course`, `Employee`, `Schedule`, `Session`, `Reservation`, `MailTemplate`, `File`, `Holiday`, `General`（公開系）, `Batch`, `Admin`。

### Phase 1 チェックリスト

- [ ] [server/src/main.ts](../server/src/main.ts) を読んだ（Bootstrap・Swagger・CORS 等）
- [ ] [server/src/app.module.ts](../server/src/app.module.ts) で import 一覧を把握した
- [ ] [client/src/app/layout.tsx](../client/src/app/layout.tsx) を読んだ
- [ ] `client/src/app/[organizationCode]/` 以下のディレクトリ構成を眺めた（`manage` と `[storeCode]` の違い）
- [ ] [client/orval.config.ts](../client/orval.config.ts) を読んだ

---

## Phase 2: Next.js — ルーティングと状態（2〜4日）

| テーマ | 読む場所 | 到達目標 |
|--------|----------|----------|
| 管理画面のレイアウト | [client/src/components/layout/EmployeeLayout.tsx](../client/src/components/layout/EmployeeLayout.tsx) | サイドナビ・店舗選択など共通 UI の置き場所を理解する |
| TanStack Query | [client/src/providers/query-provider.tsx](../client/src/providers/query-provider.tsx) | キャッシュの前提（staleTime 等）を把握する |
| グローバル状態（認証・店舗） | [client/src/store/useAuthStore.ts](../client/src/store/useAuthStore.ts), [useSelectedStoreStore.ts](../client/src/store/useSelectedStoreStore.ts) | Zustand の責務範囲を理解する |
| ルート定義の一元化 | [client/src/lib/routes.ts](../client/src/lib/routes.ts) | `organizationCode` を含むパス生成を追える |

**演習案**: `manage/reservations` と `manage/login` の `page.tsx` を比べ、認証が要る画面とそうでない画面の違いを列挙する。

### Phase 2 チェックリスト

- [ ] [EmployeeLayout.tsx](../client/src/components/layout/EmployeeLayout.tsx) を読んだ
- [ ] [query-provider.tsx](../client/src/providers/query-provider.tsx) を読んだ
- [ ] [useAuthStore.ts](../client/src/store/useAuthStore.ts) を読んだ
- [ ] [useSelectedStoreStore.ts](../client/src/store/useSelectedStoreStore.ts) を読んだ
- [ ] [routes.ts](../client/src/lib/routes.ts) を読んだ
- [ ] [manage/login/page.tsx](../client/src/app/[organizationCode]/manage/login/page.tsx) と [manage/reservations/page.tsx](../client/src/app/[organizationCode]/manage/reservations/page.tsx) を比較した

---

## Phase 3: NestJS — 横断関心事（2〜3日）

| テーマ | 読む場所 | 到達目標 |
|--------|----------|----------|
| JWT と組織 | [server/src/infrastructure/auth/jwt-auth.guard.ts](../server/src/infrastructure/auth/jwt-auth.guard.ts), [organization.guard.ts](../server/src/infrastructure/auth/organization.guard.ts) | ガードの順序と `Request` に載る情報を説明できる |
| 店舗アクセス | インターフェース: [application/common/store-access.service.ts](../server/src/application/common/store-access.service.ts) / 実装: [infrastructure/auth/store-access.service.ts](../server/src/infrastructure/auth/store-access.service.ts)（各 `*.module.ts` で `STORE_ACCESS_SERVICE` にバインド） | UseCase からどう呼ばれるかを1つ追う |
| DI と Repository シンボル | 任意の `server/src/*.module.ts` と [CLAUDE.md](../CLAUDE.md) の DI 節 | `Symbol` で interface を束ねる理由を説明できる |

### Phase 3 チェックリスト

- [ ] [jwt-auth.guard.ts](../server/src/infrastructure/auth/jwt-auth.guard.ts) を読んだ
- [ ] [organization.guard.ts](../server/src/infrastructure/auth/organization.guard.ts) を読んだ
- [ ] [jwt.strategy.ts](../server/src/infrastructure/auth/jwt.strategy.ts) を読んだ（JWT のペイロードと User の関係）
- [ ] [store-access.service.ts](../server/src/application/common/store-access.service.ts)（インターフェース）を読んだ
- [ ] [store-access.service.ts](../server/src/infrastructure/auth/store-access.service.ts)（`StoreAccessServiceImpl` 実装）を読んだ
- [ ] 任意の1機能で、UseCase が `StoreAccessService` または `assertStoreAccess` をどう使うか追った
- [ ] [reservation.module.ts](../server/src/reservation.module.ts) など、任意のモジュールで `providers` の `provide: SYMBOL` を確認した

---

## Phase 4: 機能別ディープダイブ（機能ごと 0.5〜2日）

各機能で **代表ページ** と **代表 Controller** を起点に、同じパターンで読む。

| 機能 | ビジネス内容 | フロント（例） | バックエンド（例） |
|------|--------------|----------------|-------------------|
| **認証・登録** | ログイン、パスワードリセット、初回登録 | `manage/login`, `manage/register`, `manage/password-reset/**` | [auth.controller.ts](../server/src/presentation/rest/auth.controller.ts), [auth.module.ts](../server/src/auth.module.ts) |
| **店舗・組織** | 店舗 CRUD、店舗情報 | `manage/stores/**`, `manage/store-info/**` | [store.controller.ts](../server/src/presentation/rest/store.controller.ts) |
| **カテゴリ** | カテゴリマスタ | `manage/categories/**` | [category.controller.ts](../server/src/presentation/rest/category.controller.ts) |
| **コース** | コース設定 | `manage/courses/**`, 公開 `[storeCode]/courses/**` | [course.controller.ts](../server/src/presentation/rest/course.controller.ts) |
| **従業員** | アカウント管理 | `manage/employees/**`, `manage/account` | [employee.controller.ts](../server/src/presentation/rest/employee.controller.ts) |
| **スケジュール** | 営業スケジュール | `manage/schedules/**` | [schedule.controller.ts](../server/src/presentation/rest/schedule.controller.ts) |
| **セッション** | 枠・在庫に近い単位 | `manage/sessions/**` | [session.controller.ts](../server/src/presentation/rest/session.controller.ts) |
| **予約（中核）** | 予約一覧・詳細・編集・カレンダー | `manage/reservations/**`, `manage/reservation-calendar` | [reservation.controller.ts](../server/src/presentation/rest/reservation.controller.ts) — **最も読む価値が高い縦割り**（[laravel-to-trialmaster-learning-roadmap.md](./laravel-to-trialmaster-learning-roadmap.md) Step 2〜6 と一致） |
| **公開予約フロー** | 来店客向け予約 | `[storeCode]/book/**`, `[storeCode]/reservations/**` | [general/](../server/src/presentation/rest/general/) 配下（組織・店舗の公開 API）、[general.module.ts](../server/src/general.module.ts) |
| **メールテンプレート** | リマインド等 | `manage/email-templates/**` | [mail-template.controller.ts](../server/src/presentation/rest/mail-template.controller.ts) |
| **ファイル** | アップロード | コンポーネント側と API | [file.controller.ts](../server/src/presentation/rest/file.controller.ts) |
| **休日** | 休業日 | `manage/holidays/**` | [holiday.controller.ts](../server/src/presentation/rest/holiday.controller.ts) |
| **バッチ** | CLI ジョブ | （HTTP なし） | [server/src/batch/](../server/src/batch/), [CLAUDE.md](../CLAUDE.md) の Batch 節 |
| **管理系その他** | スーパー管理者向け等 | 該当ページがあれば | [admin.module.ts](../server/src/presentation/admin/admin.module.ts) |

**推奨順（依存が浅い順）**: 認証 → 店舗/カテゴリ → コース → スケジュール/セッション → **予約** → 公開予約 → メール/ファイル/休日 → バッチ。

### Phase 4 チェックリスト（機能ごとにチェック）

各機能で「Controller の1メソッド → 対応 UseCase → Repository（必要なら）」を1本追う。

- [ ] 認証・登録（auth）
- [ ] 店舗・組織（store）
- [ ] カテゴリ（category）
- [ ] コース（course）
- [ ] 従業員（employee）
- [ ] スケジュール（schedule）
- [ ] セッション（session）
- [ ] 予約（reservation）— 詳細は [laravel-to-trialmaster-learning-roadmap.md](./laravel-to-trialmaster-learning-roadmap.md) の Step 2〜6
- [ ] 公開予約フロー（general）
- [ ] メールテンプレート（mail-template）
- [ ] ファイル（file）
- [ ] 休日（holiday）
- [ ] バッチ（batch）— CLI の実行方法を [CLAUDE.md](../CLAUDE.md) で確認

---

## Phase 5: データモデルと変更の練習（2〜3日）

| テーマ | 読む場所 | 到達目標 |
|--------|----------|----------|
| スキーマ全体像 | [server/prisma/schema.prisma](../server/prisma/schema.prisma) | `Organization` → `Store` → `Reservation` など主要リレーションを図にできる |
| マイグレーション手順 | [CLAUDE.md](../CLAUDE.md) の Database Migrations | 変更時に触るファイル層を列挙できる |
| 統合演習 | [laravel-to-trialmaster-learning-roadmap.md](./laravel-to-trialmaster-learning-roadmap.md) の「実践演習」 | 検索条件1つ追加を最後まで行える（生成 API の再生成を含む） |

### Phase 5 チェックリスト

- [ ] [schema.prisma](../server/prisma/schema.prisma) で主要 model とリレーションを紙または図に書いた
- [ ] マイグレーションが Docker 内で行う理由と手順を [CLAUDE.md](../CLAUDE.md) から把握した
- [ ] ロードマップの「実践演習」を完了した、または同等の小変更（検索条件・表示項目1つ）を自分で行った

---

## 成果物の目安

- **TypeScript**: ドメインの Entity/VO の読み方と、テストでの型の使い方が身についている。
- **Next.js**: App Router の動的ルート、レイアウト、TanStack Query + 生成 hook の典型的な呼び方が説明できる。
- **NestJS**: Controller → UseCase → Repository → Prisma の一連と、Guard/マルチテナント制約の位置づけが説明できる。

---

## 関連ドキュメント

- [laravel-to-trialmaster-learning-roadmap.md](./laravel-to-trialmaster-learning-roadmap.md) — Laravel 経験者向けの短縮ルート（予約縦割り中心）
- [CLAUDE.md](../CLAUDE.md) — コマンド、アーキテクチャ、マルチテナント、バッチ
