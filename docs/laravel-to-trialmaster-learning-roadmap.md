# Laravel経験者向け 学習ロードマップ（TRIAL MASTER）

TypeScript / Next.js / NestJS を機能別に広く学ぶ場合は [ts-nextjs-nestjs-feature-curriculum.md](./ts-nextjs-nestjs-feature-curriculum.md) を参照してください（本書は予約機能の縦割り最短ルートに特化しています）。

## このドキュメントの目的

- Laravel経験者が、このプロジェクトを短期間で理解し、軽微〜中規模修正まで進めるための手順を示す
- 「View / Controller / Route / Model」の対応を明確にし、読む順番を固定する

## まず押さえる対応関係

- View相当: `client/src/app/**/page.tsx` と `client/src/components/**`
- Route相当:
  - 画面ルート: `client/src/app` のディレクトリ構成
  - APIルート: `server/src/presentation/rest/*.controller.ts` のデコレータ
- Controller相当: `server/src/presentation/rest/*.controller.ts`
- Service相当: `server/src/application/**/*.usecase.ts`
- Model相当（分割）:
  - Entity/契約: `server/src/domain/**`
  - 永続化実装: `server/src/infrastructure/persistence/*.repository.impl.ts`
  - スキーマ: `server/prisma/schema.prisma`

## 学習ステップ（2週間想定）

### Step 1: 全体像を把握（1-2日）

- 読むファイル
  - `README.md`
  - `CLAUDE.md`
  - `server/src/main.ts`
  - `server/src/app.module.ts`
- 到達目標
  - 起動時の流れとモジュール構成を説明できる
  - `organizationCode` を軸にしたマルチテナント前提を理解する

### Step 2: フロントの画面ルートとViewを理解（2-3日）

- 読むファイル
  - `client/src/app/[organizationCode]/manage/reservations/page.tsx`
  - `client/src/app/[organizationCode]/manage/reservations/[id]/page.tsx`
  - `client/src/components/common/MasterSearchList.tsx`
  - `client/src/lib/routes.ts`
- 到達目標
  - App RouterのルールでURLと画面がどう対応するか説明できる
  - 一覧→詳細の画面遷移を追える

### Step 3: フロントのAPI呼び出しパターンを理解（2日）

- 読むファイル
  - `client/src/api/generated/reservations/reservations.ts`
  - `client/src/lib/axios.ts`
  - `client/src/providers/query-provider.tsx`
- 到達目標
  - generated hook（TanStack Query）で取得・更新する流れを説明できる
  - mutation後の再取得（invalidate）パターンを追える

### Step 4: バックエンドの処理経路を理解（3日）

- 読むファイル
  - `server/src/presentation/rest/reservation.controller.ts`
  - `server/src/application/reservation/get-reservations.usecase.ts`
  - `server/src/domain/reservation/reservation.repository.ts`
  - `server/src/infrastructure/persistence/reservation.repository.impl.ts`
- 到達目標
  - `Controller -> UseCase -> Repository interface -> Repository impl -> Prisma` の流れを説明できる
  - Controllerから直接DBを触らない理由を理解する

### Step 5: 認証・認可・テナント制約を理解（2日）

- 読むファイル
  - `server/src/infrastructure/auth/jwt-auth.guard.ts`
  - `server/src/infrastructure/auth/organization.guard.ts`
  - `server/src/application/common/store-access.service.ts`
- 到達目標
  - JWT認証と組織ガードの役割分担を説明できる
  - 店舗アクセス制御がUseCaseでどう効くか説明できる

### Step 6: DBスキーマと永続化を理解（2日）

- 読むファイル
  - `server/prisma/schema.prisma`
  - `server/src/infrastructure/persistence/prisma.module.ts`
  - `server/src/infrastructure/persistence/reservation.repository.impl.ts`
- 到達目標
  - `Reservation` を中心に `organizationId`, `storeId` がどう保持されるか理解する
  - フィルタ追加時にどこを変更するか見積もれる

## 実践演習（最小改修）

### テーマ

- 予約一覧に新しい検索条件を1つ追加する（例: 電話番号完全一致）

### 変更候補（事前チェックリスト）

- フロント
  - `client/src/app/[organizationCode]/manage/reservations/page.tsx`
  - `client/src/api/generated/reservations/reservations.ts`（必要なら再生成）
- バックエンド
  - `server/src/presentation/rest/reservation.controller.ts`
  - `server/src/application/reservation/get-reservations.usecase.ts`
  - `server/src/domain/reservation/reservation.repository.ts`
  - `server/src/infrastructure/persistence/reservation.repository.impl.ts`

### 完了判定

- 変更理由を説明できる
- 影響範囲（画面・API・UseCase・Repository）を説明できる
- マルチテナント条件（organization/store）を壊していないことを説明できる

## つまずきやすいポイント

- generated APIコードを直接編集してしまう
- Controllerにロジックを寄せ過ぎる
- 日時（UTC/JST）変換責務を見落とす
- `organizationId` / `storeId` フィルタを漏らす
