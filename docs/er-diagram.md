# データベースER図

以下は、Prismaスキーマに基づいたデータベースのER図です。

```mermaid
erDiagram
    Organization ||--o{ User : "所属する"
    Organization ||--o{ Course : "提供する"
    Organization ||--o{ ReservationSlot : "作成する"
    Organization ||--o{ Customer : "持つ"
    Organization ||--o{ Reservation : "管理する"
    Organization ||--o{ Review : "持つ"
    Organization ||--o{ ReminderTemplate : "持つ"
    
    Course ||--o{ ReservationSlot : "持つ"
    ReservationSlot ||--o{ Reservation : "予約される"
    Customer ||--o{ Reservation : "予約する"
    Reservation ||--o| Review : "持つ"
    
    Organization {
        int id PK
        string name
        string email
        string password
        string address
        string phone
        string token
        datetime token_expires_at
        boolean is_active
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    User {
        int id PK
        int organization_id FK
        string name
        string email
        string password
        string role "Enum:UserRole"
        string avatar_url
        boolean is_active
        datetime last_login_at
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    Course {
        int id PK
        int organization_id FK
        string name
        string description
        string category "Enum:CourseCategory"
        int capacity
        int duration
        decimal base_price
        string requirements
        string items_to_bring
        string notes
        string image_urls
        string video_url
        string status "Enum:CourseStatus"
        boolean is_active
        datetime publish_start_date
        datetime publish_end_date
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    ReservationSlot {
        int id PK
        int course_id FK
        int organization_id FK
        datetime start_time
        datetime end_time
        int capacity
        boolean is_bookable
        boolean is_active
        datetime booking_deadline
        int min_participants
        datetime cancellation_deadline
        string recurrence_pattern "Enum:RecurrencePattern"
        datetime recurrence_end_date
        int recurrence_count
        string exception_dates
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    Customer {
        int id PK
        int organization_id FK
        string name
        string email
        string phone
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    Reservation {
        int id PK
        int reservation_slot_id FK
        int customer_id FK
        int organization_id FK
        int participant_count
        string status "Enum:ReservationStatus"
        string confirmation_code
        json selected_options
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    Review {
        int id PK
        int reservation_id FK
        int organization_id FK
        int rating
        string comment
        string image_urls
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }

    ReminderTemplate {
        int id PK
        int organization_id FK
        string name
        string title_template
        string body_template
        int hours_before
        boolean is_active
        datetime created_at
        datetime updated_at
        datetime deleted_at
    }
```

## Enum定義

以下のEnum型が定義されています：

### UserRole
```
enum UserRole {
  ADMIN
  STAFF
}
```

### CourseCategory
```
enum CourseCategory {
  COOKING
  CRAFT
  OUTDOOR
  CULTURE
  SPORTS
  OTHER
}
```

### CourseStatus
```
enum CourseStatus {
  DRAFT
  PUBLISHED
  PRIVATE
  ARCHIVED
}
```

### RecurrencePattern
```
enum RecurrencePattern {
  DAILY
  WEEKLY
  MONTHLY
  CUSTOM
  NONE
}
```

### ReservationStatus
```
enum ReservationStatus {
  PENDING
  CONFIRMED
  CANCELED
  COMPLETED
  NO_SHOW
}
```

## Entity Descriptions

### Organization
Organizationは、システムを利用する組織や事業者を表します。基本情報（名前、メールアドレス、パスワード、住所、電話番号）を含み、Course、ReservationSlot、Customer、Reservation、Review、ReminderTemplate、Userとの関連を持ちます。is_activeフィールドは組織のアクティブ状態を管理します。

### User
Userは、組織に所属するシステム利用者を表します。名前、メールアドレス、パスワード、役割（ADMIN、STAFFなど）、最終ログイン日時などの情報を含みます。各ユーザーはOrganizationに所属します。is_activeフィールドはユーザーアカウントのアクティブ状態を管理します。

### Course
Courseは、Organizationによって提供される体験コースを定義します。名前、説明、カテゴリ（料理、クラフトなど）、定員、所要時間、基本料金、必要条件、持ち物、注意事項、メディアURLなどを含みます。ステータスは「下書き」「公開中」「非公開」「アーカイブ済み」などの状態を管理します。is_activeフィールドはコースのアクティブ状態を管理し、statusフィールドと組み合わせて公開状態を制御します。各コースはReservationSlotとの関連を持ちます。

### ReservationSlot
ReservationSlotは、特定のCourseの予約可能な時間枠を表します。開始時間、終了時間、定員、予約可否、予約期限、キャンセル期限などの情報を含みます。is_bookableフィールドは予約受付可否を、is_activeフィールドは予約枠の有効/無効状態を管理します。繰り返しパターンは「毎日」「毎週」「毎月」「カスタム」「なし」などのパターンを指定できます。各ReservationSlotはReservationとの関連を持ちます。

### Customer
Customerは、予約を行うユーザー（予約者/顧客）を表します。名前、メールアドレス、電話番号などの基本情報を含み、Organizationとの関連を持ちます。各CustomerはReservationとの関連を持ちます。

### Reservation
Reservationは、Customerによる予約情報を含みます。予約したReservationSlot、予約したCustomer、参加人数、ステータス（保留中、確認済み、キャンセル済み、完了、ノーショー）、確認コードなどの情報を持ちます。各ReservationはReviewとの関連を持ちます。

### Review
Reviewは、体験に対するユーザーのフィードバックを記録します。評価、コメント、写真URLなどを含みます。

### ReminderTemplate
ReminderTemplateは、予約に関連するリマインダー通知のテンプレートを定義します。テンプレート名、件名テンプレート、本文テンプレート、通知タイミング（時間前）などを含みます。

## Table and Column Mappings

Prismaモデルとデータベーステーブルの対応は以下のとおりです：

| Prisma Model | Database Table | Notes |
|--------------|----------------|-------|
| Organization | organization | キャメルケースのモデル名はスネークケースのテーブル名に変換されます |
| User | user | |
| Course | course | |
| ReservationSlot | reservation_slot | |
| Customer | customer | |
| Reservation | reservation | |
| Review | review | |
| ReminderTemplate | reminder_template | |

フィールド名も同様に、キャメルケースからスネークケースに変換されます（例：`basePrice` → `base_price`）。
