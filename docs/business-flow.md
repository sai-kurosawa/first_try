# システム業務フロー図

このドキュメントでは、システムにおける主要な業務フローをMermaid図で定義します。

## 目次

1. [全体アプリケーションフロー](#全体アプリケーションフロー)
2. [認証フロー](#認証フロー)
3. [システムユーザー情報管理フロー](#システムユーザー情報管理フロー)
4. [ユーザー管理フロー](#ユーザー管理フロー)
5. [コース管理フロー](#コース管理フロー)
6. [予約管理フロー](#予約管理フロー)

## 全体アプリケーションフロー

```mermaid
flowchart TD
    User([ユーザー]) --> CheckType{ユーザー区分}
    CheckType -->|顧客| CustomerFlow[顧客フロー]
    CheckType -->|システム管理者| SystemUserFlow[システム管理者フロー]
    CheckType -->|システム利用者| StaffFlow[システム利用者フロー]
    
    CustomerFlow --> SearchExp[体験プラン検索]
    CustomerFlow --> MakeReserv[体験予約]
    CustomerFlow --> CheckReserv[予約確認・キャンセル]
    CustomerFlow --> PostReview[体験レビュー投稿]
    
    SystemUserFlow --> Login[ログイン]
    Login -->|初回ログイン| InitialSetup[初回パスワード設定]
    Login -->|通常ログイン| Dashboard[ダッシュボード]
    
    Dashboard --> ManageSysInfo[システムユーザー情報管理]
    Dashboard --> ManageUser[ユーザー管理]
    Dashboard --> ManageCourse[コース管理]
    Dashboard --> ManageSlot[予約枠管理]
    Dashboard --> CheckSlot[予約枠確認]
    
    StaffFlow --> StaffLogin[ログイン]
    StaffLogin --> StaffDashboard[ダッシュボード]
    StaffDashboard --> ViewCourses[コース閲覧]
    StaffDashboard --> ViewReservations[予約確認]
```

## 認証フロー

```mermaid
sequenceDiagram
    actor User as システム管理者/システム利用者
    participant Frontend as フロントエンド
    participant Backend as バックエンドAPI
    participant DB as データベース
    
    User->>Frontend: ログイン画面アクセス
    Frontend->>User: ログインフォーム表示
    
    alt 初回ログイン
        User->>Frontend: 初期認証情報入力
        Frontend->>Backend: 初回ログインリクエスト
        Backend->>DB: ユーザー情報確認
        Backend->>Frontend: パスワード設定画面表示
        User->>Frontend: 新パスワード設定
        Frontend->>Backend: パスワード更新
    else 通常ログイン
        User->>Frontend: メール・パスワード入力
        Frontend->>Backend: ログインリクエスト
        Backend->>DB: 認証情報確認
    end
    
    Backend->>Frontend: JWT発行・ユーザー情報返却
    Frontend->>Frontend: トークン保存
    Frontend->>User: ダッシュボード表示
```

## システムユーザー情報管理フロー

```mermaid
flowchart TD
    Start[開始] --> Login[ログイン]
    Login --> Dashboard[ダッシュボード]
    Dashboard --> ViewSysInfo[システムユーザー情報表示]
    ViewSysInfo --> EditSysInfo[システムユーザー情報編集]
    EditSysInfo --> ValidateInput[入力検証]
    ValidateInput -->|検証OK| SaveSysInfo[システムユーザー情報保存]
    ValidateInput -->|検証NG| DisplayError[エラー表示]
    DisplayError --> EditSysInfo
    SaveSysInfo --> DisplaySuccess[成功表示]
    DisplaySuccess --> Dashboard
```

システムユーザー情報管理フローは、システムユーザーが自身の情報を管理するためのフローです。

## ユーザー管理フロー

```mermaid
flowchart TD
    Start([開始]) --> Login[システム管理者ログイン]
    Login --> Dashboard[ダッシュボード表示]
    Dashboard --> UserManagement[ユーザー管理画面]
    
    UserManagement --> ListUsers[ユーザー一覧表示]
    UserManagement --> CreateUser[新規ユーザー追加]
    UserManagement --> EditUser[ユーザー情報編集]
    UserManagement --> DeleteUser[ユーザー削除]
    
    CreateUser --> InputUserBasic[基本情報入力]
    CreateUser --> SetUserRole[役割設定]
    CreateUser --> SendInvitation[招待メール送信]
    
    EditUser --> UpdateUserInfo[ユーザー情報更新]
    EditUser --> ChangeRole[役割変更]
    EditUser --> ResetPassword[パスワードリセット]
```

## コース管理フロー

```mermaid
flowchart TD
    Start([開始]) --> Login[システム管理者ログイン]
    Login --> CourseList[コース一覧表示]
    
    CourseList --> CreateCourse[コース新規作成]
    CourseList --> ViewCourse[コース詳細表示]
    CourseList --> EditCourse[コース編集]
    
    CreateCourse --> InputBasicInfo[基本情報入力]
    CreateCourse --> InputDetailInfo[詳細情報入力]
    CreateCourse --> AddMedia[メディア追加]
    CreateCourse --> SetPublish[公開設定]
    
    EditCourse --> UpdateCourse[コース情報更新]
```

## 予約管理フロー

```mermaid
flowchart TD
    Start([開始]) --> Login[システム管理者ログイン]
    Login --> SlotManagement[予約枠管理]
    
    SlotManagement --> CreateSlot[予約枠作成]
    SlotManagement --> ViewSlot[予約枠確認]
    SlotManagement --> EditSlot[予約枠編集]
    
    CreateSlot --> InputBasicInfo[基本情報入力]
    CreateSlot --> SetRepeatRule[繰り返し設定]
    CreateSlot --> SetDetailInfo[詳細設定]
    
    InputBasicInfo --> SelectCourse[コース選択]
    InputBasicInfo --> SetDateTime[日時設定]
    InputBasicInfo --> SetCapacity[定員設定]
    InputBasicInfo --> SetStatus[予約可能状態設定]
    
    SetDetailInfo --> SetDeadline[予約締切設定]
    SetDetailInfo --> SetMinParticipants[最小予約人数設定]
    SetDetailInfo --> SetCancelDeadline[キャンセル期限設定]
    
    ViewSlot --> CheckReservation[予約状況確認]
```

## データフロー

各業務フローにおけるデータの流れは、[ER図](./er-diagram.md)に定義されているデータモデルに基づいています。
実際の業務アプリケーションでは、これらのフローに沿って以下の処理が実行されます：

1. **データの検証** - 入力データの形式、必須項目、制約条件などを検証
2. **データベース操作** - トランザクションを用いた安全なCRUD操作
3. **監査ログ記録** - 重要な操作（登録・変更・削除）のログ記録
4. **通知** - 必要に応じて関係者への通知（メール等）

## フロント/バックエンドの連携

```mermaid
sequenceDiagram
    actor User as ユーザー
    participant Frontend as フロントエンド(React Remix)
    participant API as バックエンドAPI(GraphQL)
    participant DB as データベース(PostgreSQL)
    
    User->>Frontend: 操作実行
    Frontend->>Frontend: 入力検証・UI更新
    Frontend->>API: GraphQLクエリ/ミューテーション
    API->>DB: Prisma ORM経由でデータ操作
    DB->>API: 操作結果
    API->>Frontend: レスポンス
    Frontend->>User: 画面更新
```

## 例外フロー

以下の例外フローもシステムでは考慮されています：

1. **データ重複エラー処理** - 一意性制約に違反するデータ登録時のエラー処理
2. **接続エラー処理** - バックエンドとの通信エラーの場合のリトライやフォールバック
3. **セッションタイムアウト処理** - 認証トークンの期限切れ時の再認証フロー 