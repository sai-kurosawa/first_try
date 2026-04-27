# TRIAL MASTER

## プロジェクト概要

TRIAL MASTER は、NestJS (バックエンド) と Next.js (フロントエンド) を使用したWebアプリケーションです。
モノレポ構成を採用し、Docker による開発環境の統一を行っています。

## 開発環境セットアップ

### 必要要件

- Node.js v20 以上
- Docker & Docker Compose
- **サーバーデプロイ先の情報**（VPSのIPアドレス、SSH鍵など）※デプロイする場合

### セットアップ手順

1. **リポジトリのクローン**
   ```bash
   git clone <repository-url>
   cd trial-master
   ```

2. **依存関係のインストール**
   ルートディレクトリで実行すると、client/server 両方の依存関係がインストールされます。
   ```bash
   npm install
   # 各ディレクトリで npm install が実行されます
   # (postinstall スクリプトなどで自動化されている場合、または手動で各ディレクトリで実施)
   cd client && npm install
   cd ../server && npm install
   ```
   *補足: 現在の構成ではルートの package.json に workspaces 設定がないため、個別にインストールが必要です。*

3. **環境変数の設定**
   `.env` ファイルは Docker Compose で管理されているため、ローカル開発では `docker-compose.yml` 内の設定が使用されます。
   必要に応じて `server/.env` や `client/.env.local` を作成してください（通常はDocker経由で注入されるため不要）。

4. **開発サーバーの起動**
   ルートディレクトリで以下のコマンドを実行します。
   ```bash
   docker compose up -d
   ```
   - フロントエンド: http://localhost:3000
   - バックエンド: http://localhost:3001
   - データベース (PostgreSQL): localhost:5432

### 開発の流れ

1. **ブランチ作成**: `develop` ブランチから機能ごとのブランチを作成 (`feat/xxx`)
2. **コーディング**:
   - `client/`: フロントエンドの実装
   - `server/`: バックエンドの実装
3. **コミット**: Husky により、コミット時に自動で Lint と Format が実行されます。
4. **プッシュ & PR**: GitHub にプッシュし、Pull Request を作成。CI が自動で実行されます。

---

## リモートDBへの接続方法（開発用）

VPS上のデータベース（PostgreSQL）にローカルPCから直接接続する方法です。
SSHポートフォワーディング（トンネリング）を使用します。

### 1. SSHトンネルの確立

ローカルPCのターミナルで以下のコマンドを実行します。
これにより、ローカルの `5433` ポートへのアクセスが、SSH経由でリモートサーバーの `5432` ポート（PostgreSQL）に転送されます。

```bash
# -L [ローカルポート]:[リモートホスト]:[リモートポート]
# -N コマンドを実行せず待機するオプション
ssh -L 5433:localhost:5432 -N xs-vps-develop
```

※ `xs-vps-develop` はSSH接続設定（`~/.ssh/config`）のホスト名です。設定していない場合は `username@ip-address` に置き換えてください。
※ このコマンドを実行している間だけ接続可能です。ターミナルは開いたままにしておいてください。

### 2. ローカルからの接続

トンネルが確立している状態で、ローカルから `localhost:5433` に対して接続します。

**Prisma Seed の実行例:**
```bash
# serverディレクトリで実行
export DATABASE_URL="postgresql://trial_master_user:trial_master_password@localhost:5433/trial_master_db"
npx prisma db seed
```

**GUIクライアント（TablePlusなど）からの接続:**
- Host: `localhost`
- Port: `5433`
- User: `trial_master_user`
- Password: `trial_master_password` (実際のパスワードを確認してください)
- Database: `trial_master_db`

---

## コマンド (Scripts) の説明

### ルート (`/`)

- `npm run prepare`: Husky のインストール（Git hook の有効化）
- `npm run check`: server と client 両方の型チェック・Lint・テストを一括実行
- `npm run check:ci`: CI環境用の一括チェック（警告をエラーとして扱う等）

### クライアント (`/client`)

- `npm run dev`: Next.js 開発サーバー起動
- `npm run build`: 本番用ビルド
- `npm run start`: ビルド後の本番サーバー起動
- `npm run lint`: ESLint の実行と自動修正
- `npm run format`: Prettier によるコード整形
- `npm run type-check`: TypeScript の型チェック
- `npm run test`: Jest による単体テスト
- `npm run generate:api`: OpenAPI 定義 (backend) から API クライアントコードを自動生成 (Orval)

### サーバー (`/server`)

- `npm run start:dev`: NestJS 開発サーバー起動（ホットリロード有効）
- `npm run build`: 本番用ビルド
- `npm run lint`: ESLint の実行と自動修正
- `npm run format`: Prettier によるコード整形
- `npm run test`: Jest による単体テスト
- `npm run prisma:generate`: Prisma クライアントの生成
- `npm run prisma:migrate`: DBマイグレーションの実行（開発用）
- `npm run prisma:studio`: DBの中身を確認できるGUIツール起動

---

## データベース (Prisma) の変更方法

1. `server/prisma/schema.prisma` を編集してスキーマを変更する。
2. 以下のコマンドでマイグレーションファイルを作成し、DBに適用する。
   ```bash
   # server ディレクトリで実行
   npx prisma migrate dev --name <変更内容の名前>
   # 例: npx prisma migrate dev --name add_user_model
   ```
3. Prisma Client（型定義）を更新する（マイグレーション時に自動で走りますが、手動でやる場合）。
   ```bash
   npm run prisma:generate
   ```

---

## アーキテクチャ (DDD)

バックエンド (`server`) はドメイン駆動設計 (DDD) のオニオンアーキテクチャを採用しています。

- **Domain 層 (`src/domain`)**: ビジネスロジック、エンティティ、値オブジェクト。外部への依存なし。
- **Application 層 (`src/application`)**: ユースケースの実装。ドメイン層を使ってタスクを達成する。
- **Infrastructure 層 (`src/infrastructure`)**: DB接続、外部API通信などの具体的な実装。
- **Presentation 層 (`src/presentation`)**: コントローラー（APIエンドポイント）。リクエストを受け取り、ユースケースを呼び出す。

---

## バッチの実行方法

バッチ処理は、`docker exec` でコンテナ内のCLIコマンドとして実行します。ネットワーク経由のHTTPアクセスは不要で、サーバーへのSSHアクセスを持つ管理者のみが実行できます。

### コマンド一覧

```bash
# リマインダーメール送信
docker exec trial-master-server node dist/batch-runner.js send-reminder-mail

# 予約枠生成
docker exec trial-master-server node dist/batch-runner.js create-sessions

# 未使用ファイルクリーンアップ（dry-run：一覧のみ）
docker exec trial-master-server node dist/batch-runner.js cleanup-unused-files

# 未使用ファイルクリーンアップ（実際に移動）
docker exec trial-master-server node dist/batch-runner.js cleanup-unused-files --no-dry-run
```

### 出力形式

結果はJSON形式でstdoutに出力されます。終了コードは成功時0、失敗時1です。

**リマインダーメール送信の出力例:**
```json
{
  "success": true,
  "sentCount": 5,
  "skippedCount": 2,
  "errorCount": 0,
  "duration": 1234
}
```

**予約枠生成の出力例:**
```json
{
  "success": true,
  "processedCount": 10,
  "createdCount": 25,
  "skippedCount": 5,
  "errorCount": 0,
  "duration": 2345
}
```

### crontabでの定期実行例（本番環境）

```bash
# リマインダーメール: 毎時実行
0 * * * * docker exec trial-master-server node dist/batch-runner.js send-reminder-mail >> /var/log/batch.log 2>&1

# 予約枠生成: 毎日深夜2時
0 2 * * * docker exec trial-master-server node dist/batch-runner.js create-sessions >> /var/log/batch.log 2>&1
```

### 注意事項

- **リマインダーメール**: アクティブなリマインダーテンプレートに基づいて実行。既に送信済みのメールは自動スキップ
- **予約枠生成**: アクティブなスケジュールに対して実行。既存の予約枠と重複する予約枠は作成されない
- **ファイルクリーンアップ**: dry-runモード（デフォルト）では実際のファイル移動は行わない。`--no-dry-run` で実行時にbackupディレクトリに移動

---

## APIクライアントの自動生成

バックエンドの OpenAPI (Swagger) 定義を元に、フロントエンド用の通信コードを自動生成します。

1. バックエンドサーバーを起動しておく (`docker compose up`)
2. クライアントディレクトリで以下を実行
   ```bash
   cd client
   npm run generate:api
   ```
3. `client/src/api/generated` 配下にコードが生成されます。

---

## 本番サーバ構築

本番環境（VPS）へのデプロイ前に、サーバー側で以下の設定を実施してください。

### 1. 基本ソフトウェアのインストール

#### Docker & Docker Compose のインストール

**Ubuntu/Debian の場合:**
```bash
# Docker のインストール
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Docker Compose v2 の確認（Docker に含まれています）
docker compose version

# 現在のユーザーを docker グループに追加（再ログインが必要）
sudo usermod -aG docker $USER
```

**その他のディストリビューション:**
- [Docker公式ドキュメント](https://docs.docker.com/engine/install/) を参照してください

#### システムパッケージの更新
```bash
sudo apt update && sudo apt upgrade -y  # Ubuntu/Debian
```

### 2. ユーザーアカウント設定

#### deployerアカウントの作成
```bash
# deployerアカウントを作成
sudo adduser deployer

# Dockerグループに追加（Dockerコマンドを実行可能にする）
sudo usermod -aG docker deployer

# sudo権限を付与（必要に応じて）
sudo usermod -aG sudo deployer
```

#### SSH鍵認証の設定
```bash
# deployerアカウントに切り替え
sudo su - deployer

# .sshディレクトリを作成
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# 公開鍵を配置（GitHub Actionsから使用するSSH鍵の公開鍵を配置）
# authorized_keysファイルに公開鍵を追加
nano ~/.ssh/authorized_keys
# または
echo "your-public-key-here" >> ~/.ssh/authorized_keys

# 権限を設定
chmod 600 ~/.ssh/authorized_keys
```

**セキュリティ強化（推奨）:**
```bash
# /etc/ssh/sshd_config を編集
sudo nano /etc/ssh/sshd_config

# 以下の設定を変更
# PermitRootLogin no
# PasswordAuthentication no  # 鍵認証のみ許可
# PubkeyAuthentication yes

# SSHサービスを再起動
sudo systemctl restart sshd
```

### 3. ディレクトリ構造の準備

```bash
# deployerアカウントで実行
# プロジェクトディレクトリの作成
mkdir -p ~/trial-master

# データディレクトリの作成
mkdir -p ~/trial-master/data/{files,logs,certbot/{conf,www}}

# 権限を確認
ls -la ~/trial-master
```

### 4. GitHub Container Registry (GHCR) へのアクセス設定

GitHub Actionsからデプロイする際、サーバー側でGHCRからDockerイメージをプルする必要があります。

**Personal Access Token (PAT) の準備:**
1. GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. `read:packages` 権限を付与したトークンを作成
3. GitHub Actions の Secrets に `CR_PAT` として設定（既に設定済みの場合は不要）

**注意:** 初回デプロイ時に自動的にログイン処理が実行されますが、事前に確認する場合は以下を実行:
```bash
# deployerアカウントで実行
echo $CR_PAT | docker login ghcr.io -u <github-username> --password-stdin
```

### 5. ネットワーク・ファイアウォール設定

#### 必要なポートの開放
- **22** (SSH)
- **80** (HTTP - Let's Encrypt証明書取得用)
- **443** (HTTPS)

**UFW設定例（Ubuntu）:**
```bash
# ファイアウォールを有効化
sudo ufw enable

# 必要なポートを開放
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 設定を確認
sudo ufw status
```

**その他のファイアウォール:**
- iptables、firewalld などを使用している場合は、同様にポートを開放してください
- クラウドプロバイダー（AWS、GCP、Azureなど）のセキュリティグループでもポートを開放する必要があります

### 6. ドメイン・DNS設定

#### DNS設定
- ドメインのAレコードでサーバーのIPアドレスを指定
- 証明書取得前にDNSが正しく解決されることを確認

```bash
# DNS解決を確認
dig <your-domain-name>
# または
nslookup <your-domain-name>
```

**重要:** Let's Encryptの証明書取得には、80/443ポートが開放され、DNSが正しく設定されている必要があります。

### 7. セキュリティ設定（推奨）

#### タイムゾーン設定
```bash
sudo timedatectl set-timezone Asia/Tokyo
```

#### 自動セキュリティアップデート（オプション）
```bash
# Ubuntu/Debian
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### 8. GitHub Actions Secrets の設定確認

GitHubリポジトリの Settings → Secrets and variables → Actions で、以下のシークレットが設定されていることを確認してください。

#### 本番環境（Production）用シークレット
- `PRD_HOST` - サーバーのIPアドレスまたはホスト名
- `PRD_USERNAME` - SSH接続用のユーザー名（通常は `deployer`）
- `PRD_SSH_KEY` - SSH接続用の秘密鍵（複数行）
- `PRD_POSTGRES_USER` - PostgreSQLユーザー名
- `PRD_POSTGRES_PASSWORD` - PostgreSQLパスワード
- `PRD_POSTGRES_DB` - PostgreSQLデータベース名
- `PRD_JWT_SECRET` - JWT署名用のシークレットキー
- `PRD_CLIENT_URL` - フロントエンドのURL（例: `https://example.com`）
- `PRD_NEXT_PUBLIC_API_URL` - フロントエンドからアクセスするAPIのURL（例: `https://example.com/api`）
- `PRD_DOMAINS_CONFIG` - ドメイン設定（カンマ区切り、例: `example.com,www.example.com`）
- `PRD_DOMAIN_NAME` - メインドメイン名（例: `example.com`）
- `PRD_MAIL_PROVIDER` - メールプロバイダー（`sendgrid` または `smtp`）
- `PRD_SENDGRID_API_KEY` - SendGrid APIキー（SendGrid使用時）
- `PRD_SENDGRID_FROM_EMAIL` - 送信元メールアドレス（SendGrid使用時）
- `PRD_SMTP_HOST` - SMTPホスト（SMTP使用時）
- `PRD_SMTP_PORT` - SMTPポート（SMTP使用時）
- `PRD_SMTP_USER` - SMTPユーザー名（SMTP使用時）
- `PRD_SMTP_PASSWORD` - SMTPパスワード（SMTP使用時）
- `PRD_SMTP_FROM_EMAIL` - 送信元メールアドレス（SMTP使用時）
- `PRD_SMTP_SECURE` - SMTP Secure設定（`true` または `false`）
- `PRD_SMTP_REJECT_UNAUTHORIZED` - SSL証明書検証（`true` または `false`）
- `CR_PAT` - GitHub Container Registry用のPersonal Access Token（`read:packages`権限）

#### 開発環境（Develop）用シークレット
上記の `PRD_` を `DEV_` に置き換えたシークレットも同様に設定してください。

### 9. 初回デプロイ

上記の設定が完了したら、`main` または `develop` ブランチにプッシュすることで自動デプロイが開始されます。

**初回デプロイ時の処理:**
1. DockerイメージのビルドとGHCRへのプッシュ
2. サーバーへのファイル転送（`docker-compose.prod.yml`, `.env`, `nginx/app.conf.template`, `init-letsencrypt.sh`）
3. Let's Encrypt証明書の取得（`init-letsencrypt.sh` が自動実行）
4. Dockerコンテナの起動

**デプロイの確認:**
```bash
# deployerアカウントで実行
cd ~/trial-master

# コンテナの状態を確認
docker compose -f docker-compose.prod.yml ps

# ログを確認
docker compose -f docker-compose.prod.yml logs -f

# 証明書の確認
ls -la ./data/certbot/conf/live/<your-domain-name>/
```

### 10. トラブルシューティング

#### 証明書取得に失敗する場合
- DNS設定が正しいか確認
- 80/443ポートが開放されているか確認
- ファイアウォールやセキュリティグループの設定を確認

#### Dockerイメージのプルに失敗する場合
- `CR_PAT` シークレットが正しく設定されているか確認
- GitHub Container Registryへのアクセス権限を確認

#### コンテナが起動しない場合
```bash
# ログを確認
docker compose -f docker-compose.prod.yml logs

# コンテナを再起動
docker compose -f docker-compose.prod.yml restart

# 完全に再構築
docker compose -f docker-compose.prod.yml down
docker compose -f docker-compose.prod.yml up -d
```

---

## GitHub Actions / CI・CD

### CI (`.github/workflows/ci.yml`)
`main` または `develop` への Push / PR 時に実行されます。
- **Server**: Lint, Format, Test (Unit)
- **Client**: Lint, Format, Build check, Test (Unit)
- **Coverage**: テスト実行時にカバレッジレポートを作成し、Codecov へ自動アップロードします。

### CD / Deploy (`.github/workflows/deploy.yml`)
`develop` ブランチでの **CI が成功した後** に自動実行されます。
1. **Build**: Server と Client の Docker イメージをビルド
2. **Push**: GitHub Container Registry (GHCR) へイメージをプッシュ
3. **Deploy**: VPS (Xserver) へ SSH 接続し、新しいイメージをプルして再起動

---

## Husky (Git Hooks)

コミット前に `pre-commit` フックが走り、`lint-staged` が実行されます。
変更があったファイルに対してのみ、以下のチェックが自動で行われます。
- Prettier (整形)
- TypeScript (型チェック)
- ESLint (静的解析)
- Jest (関連するテストのみ実行)

これにより、エラーがある状態でのコミットを防ぎます。

---

## ログ管理

### ログ出力方法

**`console.log`は使用しません。** NestJSの`Logger`クラスを使用してください。

Winstonロガーと統合されているため、`Logger`クラスのメソッドを呼び出すと、自動的に以下の場所に出力されます：
- コンソール（Dockerコンテナの標準出力）
- ログファイル（`combined.log`と`error.log`）

#### 使用例

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class YourService {
  private readonly logger = new Logger(YourService.name);

  someMethod() {
    // 情報ログ
    this.logger.log('処理を開始しました');
    
    // 警告ログ
    this.logger.warn('注意が必要な状況です');
    
    // エラーログ
    this.logger.error('エラーが発生しました', error.stack);
    
    // デバッグログ（LOG_LEVEL=debugの場合のみ出力）
    this.logger.debug('デバッグ情報', { someData: 'value' });
    
    // 詳細ログ
    this.logger.verbose('詳細な情報');
  }
}
```

#### ログレベル

環境変数`LOG_LEVEL`で設定可能（デフォルト: `info`）
- `error`: エラーのみ
- `warn`: 警告以上
- `info`: 情報以上（デフォルト）
- `debug`: デバッグ情報以上
- `verbose`: すべてのログ

### ログ出力設定

server側のログは、Winstonロガーを使用してファイルに出力されます。

#### 開発環境 (`docker-compose.yml`)
- ログはDockerボリューム (`server_logs`) に保存されます
- コンテナ再起動後もログは保持されます
- ログファイルの場所: コンテナ内の `/app/logs/`
  - `combined.log`: 全ログ（すべてのエンドポイント）
  - `general.log`: generalエンドポイント（公開API）のログのみ
  - `api.log`: 管理API（general以外）のログのみ
  - `error.log`: エラーログのみ（全エンドポイント）

#### プロダクション環境 (`docker-compose.prod.yml`)
- ログはホストの `./data/logs/` ディレクトリに直接マウントされます
- 親機（ホスト）から直接ログファイルにアクセス可能です
- ログファイルの場所: `./data/logs/`
  - `combined.log`: 全ログ（すべてのエンドポイント）
  - `general.log`: generalエンドポイント（公開API）のログのみ
  - `api.log`: 管理API（general以外）のログのみ
  - `error.log`: エラーログのみ（全エンドポイント）

### ログの確認方法

**プロダクション環境:**
```bash
# リアルタイムでログを確認（全ログ）
tail -f ./data/logs/combined.log

# generalエンドポイント（公開API）のログを確認
tail -f ./data/logs/general.log

# 管理API（general以外）のログを確認
tail -f ./data/logs/api.log

# エラーログのみ確認（全エンドポイント）
tail -f ./data/logs/error.log

# Dockerコンテナログも確認可能
docker logs -f trial-master-server
```

**開発環境:**
```bash
# コンテナ内のログを確認（全ログ）
docker exec trial-master-server tail -f /app/logs/combined.log

# generalエンドポイントのログを確認
docker exec trial-master-server tail -f /app/logs/general.log

# 管理APIのログを確認
docker exec trial-master-server tail -f /app/logs/api.log

# エラーログのみ確認
docker exec trial-master-server tail -f /app/logs/error.log

# Dockerコンテナログを確認
docker logs -f trial-master-server
```

### ログを仕込むべきポイント

厚めにログを出力するため、以下のポイントでログを仕込みましょう。

#### 1. **コントローラー層（Presentation Layer）**

**リクエストの受信時とレスポンス返却時**
- リクエストパラメータ（ID、検索条件など）
- レスポンスの成功/失敗
- 処理時間の計測

```typescript
@Controller(':organizationCode/manage/reservations')
export class ReservationController {
  private readonly logger = new Logger(ReservationController.name);

  @Get(':id')
  async getReservation(
    @Param('organizationCode') organizationCode: string,
    @Param('id') id: string,
    @Req() req: RequestWithUser,
  ) {
    const startTime = Date.now();
    this.logger.log(`[GET] /reservations/${id} - organizationCode: ${organizationCode}, employeeId: ${req.user.employeeId}`);
    
    try {
      const result = await this.getReservationUseCase.execute(id, ...);
      const duration = Date.now() - startTime;
      this.logger.log(`[GET] /reservations/${id} - Success (${duration}ms)`);
      return result;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(`[GET] /reservations/${id} - Failed (${duration}ms)`, error.stack);
      throw error;
    }
  }
}
```

#### 2. **ユースケース層（Application Layer）**

**ビジネスロジックの重要な処理**
- 処理の開始・終了
- データの検証結果
- ビジネスルール違反
- 外部サービス呼び出し（メール送信など）

```typescript
@Injectable()
export class UpdateReservationStatusUseCase {
  private readonly logger = new Logger(UpdateReservationStatusUseCase.name);

  async execute(id: string, dto: UpdateReservationStatusDto, ...) {
    this.logger.log(`Updating reservation status - id: ${id}, status: ${dto.status}, employeeId: ${employeeId}`);
    
    const reservation = await this.reservationRepository.findById(id);
    if (!reservation) {
      this.logger.warn(`Reservation not found - id: ${id}, organizationId: ${organizationId}`);
      throw new NotFoundException('Reservation not found');
    }

    this.logger.debug(`Reservation found - id: ${id}, currentStatus: ${reservation.status}, storeId: ${reservation.storeId}`);

    // ステータス変更処理
    const updatedReservation = reservation.cancel(); // 例
    await this.reservationRepository.update(updatedReservation);
    
    this.logger.log(`Reservation status updated - id: ${id}, from: ${reservation.status} to: ${updatedReservation.status}`);
    
    return result;
  }
}
```

#### 3. **ガード層（認証・認可）**

**認証・認可の判定結果**
- 認証成功/失敗
- 認可チェックの結果
- 不正アクセスの試行

```typescript
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      this.logger.warn(`Authentication failed - No token provided, path: ${request.url}`);
      throw new UnauthorizedException();
    }

    try {
      const payload = this.jwtService.verify(token);
      this.logger.debug(`Authentication successful - employeeId: ${payload.sub}, organizationId: ${payload.organizationId}`);
      request.user = payload;
      return true;
    } catch (error) {
      this.logger.warn(`Authentication failed - Invalid token, path: ${request.url}`, error.message);
      throw new UnauthorizedException();
    }
  }
}
```

#### 4. **リポジトリ層（Infrastructure Layer）**

**データベース操作**
- クエリの実行（重要な操作のみ）
- データが見つからない場合
- データベースエラー

```typescript
@Injectable()
export class ReservationRepositoryImpl implements ReservationRepository {
  private readonly logger = new Logger(ReservationRepositoryImpl.name);

  async findById(id: string): Promise<Reservation | null> {
    this.logger.debug(`Finding reservation by id: ${id}`);
    
    try {
      const data = await this.prisma.reservation.findUnique({ where: { id } });
      if (!data) {
        this.logger.debug(`Reservation not found - id: ${id}`);
        return null;
      }
      this.logger.debug(`Reservation found - id: ${id}`);
      return Reservation.fromPrisma(data);
    } catch (error) {
      this.logger.error(`Database error while finding reservation - id: ${id}`, error.stack);
      throw error;
    }
  }

  async create(reservation: Reservation): Promise<void> {
    this.logger.log(`Creating reservation - id: ${reservation.id}, sessionId: ${reservation.sessionId}`);
    
    try {
      await this.prisma.reservation.create({ data: reservation.toPrisma() });
      this.logger.log(`Reservation created successfully - id: ${reservation.id}`);
    } catch (error) {
      this.logger.error(`Failed to create reservation - id: ${reservation.id}`, error.stack);
      throw error;
    }
  }
}
```

#### 5. **外部サービス連携**

**メール送信、ファイルアップロードなど**
- 外部API呼び出しの開始・終了
- 成功/失敗
- レスポンスの詳細（必要に応じて）

```typescript
@Injectable()
export class MailServiceImpl implements MailService {
  private readonly logger = new Logger(MailServiceImpl.name);

  async sendReservationConfirmation(...) {
    this.logger.log(`Sending reservation confirmation email - to: ${to}, reservationId: ${reservationId}`);
    
    try {
      const result = await sgMail.send(msg);
      this.logger.log(`Email sent successfully - to: ${to}, messageId: ${result[0].headers['x-message-id']}`);
    } catch (error) {
      this.logger.error(`Failed to send email - to: ${to}`, error.stack);
      throw error;
    }
  }
}
```

#### 6. **バッチ処理**

**定期実行される処理**
- バッチの開始・終了
- 処理件数
- エラー件数
- 処理時間

```typescript
@Injectable()
export class SendReminderMailBatchService {
  private readonly logger = new Logger(SendReminderMailBatchService.name);

  async execute() {
    this.logger.log('Starting reminder mail batch job');
    const startTime = Date.now();
    
    try {
      // 処理...
      this.logger.log(`Batch job completed - sent: ${sentCount}, skipped: ${skippedCount}, errors: ${errorCount}, duration: ${Date.now() - startTime}ms`);
    } catch (error) {
      this.logger.error('Batch job failed', error.stack);
      throw error;
    }
  }
}
```

#### 7. **エラーハンドリング**

**すべてのcatchブロックでエラーログを出力**
- エラーメッセージ
- スタックトレース
- 関連するコンテキスト情報（ID、パラメータなど）

```typescript
try {
  // 処理
} catch (error) {
  this.logger.error(
    `Operation failed - context: ${JSON.stringify({ id, organizationId })}`,
    error.stack,
  );
  throw error;
}
```

### ログレベルの使い分け

- **`logger.log()`**: 通常の処理フロー（リクエスト受信、処理完了など）
- **`logger.debug()`**: 詳細な情報（データの内容、中間状態など）- 開発時のみ
- **`logger.warn()`**: 警告（データが見つからない、想定外の状態など）
- **`logger.error()`**: エラー（例外、失敗した処理など）

### 注意事項

1. **機密情報は出力しない**
   - パスワード、トークン、クレジットカード情報などは絶対にログに出力しない
   - メールアドレスや個人情報も必要最小限に

2. **パフォーマンスに注意**
   - 高頻度で実行される処理では、過度なログ出力は避ける
   - `debug`レベルを使用し、本番では無効化できるようにする

3. **構造化ログを活用**
   - 検索しやすいように、重要な情報はJSON形式で出力する
   ```typescript
   this.logger.log(`Operation completed - ${JSON.stringify({ id, status, duration })}`);
   ```