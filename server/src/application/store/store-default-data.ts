/**
 * 店舗作成時に自動投入するデフォルトデータ定義
 */

export interface DefaultMailTemplateData {
  name: string;
  titleTemplate: string;
  bodyTemplate: string;
  isActive: boolean;
}

export interface DefaultHolidayData {
  date: string;
  name: string;
}

export const DEFAULT_MAIL_TEMPLATES: DefaultMailTemplateData[] = [
  {
    name: '予約完了メール',
    titleTemplate: '【{{storeName}}】ご予約確認 - {{courseName}}',
    bodyTemplate: `-----------------------------------------------------------------------
※本メールは、自動的に配信しています。
こちらのメールは送信専用のため、直接ご返信いただいてもお問い合わせには
お答えできませんので、あらかじめご了承ください。
-----------------------------------------------------------------------

{{customerName}} 様

この度はご予約いただきありがとうございます。
{{storeName}} です。
以下の内容で予約を承りました。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【ご連絡先】
お名前: {{customerName}}
メールアドレス: {{customerEmail}}
電話番号: {{customerPhone}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

【メールマガジン受け取り】
{{isOptIn}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

当日はお気をつけてお越しください。
何かご不明な点がございましたら、お気軽にお問い合わせください。`,
    isActive: true,
  },
  {
    name: 'キャンセルメール',
    titleTemplate: '【{{storeName}}】予約キャンセル完了 - {{courseName}}',
    bodyTemplate: `-----------------------------------------------------------------------
※本メールは、自動的に配信しています。
こちらのメールは送信専用のため、直接ご返信いただいてもお問い合わせには
お答えできませんので、あらかじめご了承ください。
-----------------------------------------------------------------------

{{customerName}} 様

{{storeName}} です。
以下のご予約のキャンセルを承りました。

【キャンセルされた予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名

再度ご予約をご希望の場合は、改めてご予約ください。
何かご不明な点がございましたら、お気軽にお問い合わせください。`,
    isActive: true,
  },
  {
    name: '前日リマインドメール',
    titleTemplate: '【{{storeName}}】明日のご予約リマインダー - {{courseName}}',
    bodyTemplate: `-----------------------------------------------------------------------
※本メールは、自動的に配信しています。
こちらのメールは送信専用のため、直接ご返信いただいてもお問い合わせには
お答えできませんので、あらかじめご了承ください。
-----------------------------------------------------------------------

{{customerName}} 様

{{reservationDate}} {{startTime}} - {{endTime}} の
{{courseName}}の予約が明日に迫っております。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

当日はお気をつけてお越しください。`,
    isActive: true,
  },
  {
    name: '当日リマインドメール',
    titleTemplate: '【{{storeName}}】本日のご予約リマインダー - {{courseName}}',
    bodyTemplate: `-----------------------------------------------------------------------
※本メールは、自動的に配信しています。
こちらのメールは送信専用のため、直接ご返信いただいてもお問い合わせには
お答えできませんので、あらかじめご了承ください。
-----------------------------------------------------------------------

{{customerName}} 様

本日 {{startTime}} - {{endTime}} の
{{courseName}}の予約がございます。

【予約内容】
予約ID: {{reservationId}}
店舗名: {{storeName}}
店舗住所: {{storeAddress}}
店舗電話番号: {{storePhone}}
コース: {{courseName}}
日時: {{reservationDate}} {{startTime}} - {{endTime}}
人数: {{participantCount}}名
予約確認コード: {{confirmationCode}}

【必要事項】
{{requirements}}

【持参物】
{{itemsToBring}}

【コースに関する注意事項】
{{courseNotes}}

【お客様からの備考】
{{reservationNotes}}

{{selectedOptions}}
予約確認・キャンセルはこちら: {{confirmationUrl}}

お気をつけてお越しください。`,
    isActive: true,
  },
];

export const DEFAULT_JAPANESE_HOLIDAYS: DefaultHolidayData[] = [
  // 2026年
  { date: '2026-01-01', name: '元日' },
  { date: '2026-01-12', name: '成人の日' },
  { date: '2026-02-11', name: '建国記念の日' },
  { date: '2026-02-23', name: '天皇誕生日' },
  { date: '2026-03-20', name: '春分の日' },
  { date: '2026-04-29', name: '昭和の日' },
  { date: '2026-05-03', name: '憲法記念日' },
  { date: '2026-05-04', name: 'みどりの日' },
  { date: '2026-05-05', name: 'こどもの日' },
  { date: '2026-05-06', name: '振替休日' },
  { date: '2026-07-20', name: '海の日' },
  { date: '2026-08-11', name: '山の日' },
  { date: '2026-09-21', name: '敬老の日' },
  { date: '2026-09-22', name: '国民の休日' },
  { date: '2026-09-23', name: '秋分の日' },
  { date: '2026-10-12', name: 'スポーツの日' },
  { date: '2026-11-03', name: '文化の日' },
  { date: '2026-11-23', name: '勤労感謝の日' },
  // 2027年
  { date: '2027-01-01', name: '元日' },
  { date: '2027-01-11', name: '成人の日' },
  { date: '2027-02-11', name: '建国記念の日' },
  { date: '2027-02-23', name: '天皇誕生日' },
  { date: '2027-03-21', name: '春分の日' },
  { date: '2027-03-22', name: '振替休日（春分の日）' },
  { date: '2027-04-29', name: '昭和の日' },
  { date: '2027-05-03', name: '憲法記念日' },
  { date: '2027-05-04', name: 'みどりの日' },
  { date: '2027-05-05', name: 'こどもの日' },
  { date: '2027-07-19', name: '海の日' },
  { date: '2027-08-11', name: '山の日' },
  { date: '2027-09-20', name: '敬老の日' },
  { date: '2027-09-23', name: '秋分の日' },
  { date: '2027-10-11', name: 'スポーツの日' },
  { date: '2027-11-03', name: '文化の日' },
  { date: '2027-11-23', name: '勤労感謝の日' },
  // 2028年
  { date: '2028-01-01', name: '元日' },
  { date: '2028-01-10', name: '成人の日' },
  { date: '2028-02-11', name: '建国記念の日' },
  { date: '2028-02-23', name: '天皇誕生日' },
  { date: '2028-03-20', name: '春分の日' },
  { date: '2028-04-29', name: '昭和の日' },
  { date: '2028-05-03', name: '憲法記念日' },
  { date: '2028-05-04', name: 'みどりの日' },
  { date: '2028-05-05', name: 'こどもの日' },
  { date: '2028-07-17', name: '海の日' },
  { date: '2028-08-11', name: '山の日' },
  { date: '2028-09-18', name: '敬老の日' },
  { date: '2028-09-22', name: '秋分の日' },
  { date: '2028-10-09', name: 'スポーツの日' },
  { date: '2028-11-03', name: '文化の日' },
  { date: '2028-11-23', name: '勤労感謝の日' },
  // 2029年
  { date: '2029-01-01', name: '元日' },
  { date: '2029-01-08', name: '成人の日' },
  { date: '2029-02-11', name: '建国記念の日' },
  { date: '2029-02-12', name: '振替休日（建国記念の日）' },
  { date: '2029-02-23', name: '天皇誕生日' },
  { date: '2029-03-20', name: '春分の日' },
  { date: '2029-04-29', name: '昭和の日' },
  { date: '2029-04-30', name: '振替休日（昭和の日）' },
  { date: '2029-05-03', name: '憲法記念日' },
  { date: '2029-05-04', name: 'みどりの日' },
  { date: '2029-05-05', name: 'こどもの日' },
  { date: '2029-07-16', name: '海の日' },
  { date: '2029-08-11', name: '山の日' },
  { date: '2029-09-17', name: '敬老の日' },
  { date: '2029-09-23', name: '秋分の日' },
  { date: '2029-09-24', name: '振替休日（秋分の日）' },
  { date: '2029-10-08', name: 'スポーツの日' },
  { date: '2029-11-03', name: '文化の日' },
  { date: '2029-11-23', name: '勤労感謝の日' },
  // 2030年
  { date: '2030-01-01', name: '元日' },
  { date: '2030-01-14', name: '成人の日' },
  { date: '2030-02-11', name: '建国記念の日' },
  { date: '2030-02-23', name: '天皇誕生日' },
  { date: '2030-03-20', name: '春分の日' },
  { date: '2030-04-29', name: '昭和の日' },
  { date: '2030-05-03', name: '憲法記念日' },
  { date: '2030-05-04', name: 'みどりの日' },
  { date: '2030-05-05', name: 'こどもの日' },
  { date: '2030-05-06', name: '振替休日（こどもの日）' },
  { date: '2030-07-15', name: '海の日' },
  { date: '2030-08-11', name: '山の日' },
  { date: '2030-08-12', name: '振替休日（山の日）' },
  { date: '2030-09-16', name: '敬老の日' },
  { date: '2030-09-23', name: '秋分の日' },
  { date: '2030-10-14', name: 'スポーツの日' },
  { date: '2030-11-03', name: '文化の日' },
  { date: '2030-11-04', name: '振替休日（文化の日）' },
  { date: '2030-11-23', name: '勤労感謝の日' },
  // 2031年
  { date: '2031-01-01', name: '元日' },
  { date: '2031-01-13', name: '成人の日' },
  { date: '2031-02-11', name: '建国記念の日' },
  { date: '2031-02-23', name: '天皇誕生日' },
  { date: '2031-02-24', name: '振替休日（天皇誕生日）' },
  { date: '2031-03-21', name: '春分の日' },
  { date: '2031-04-29', name: '昭和の日' },
  { date: '2031-05-03', name: '憲法記念日' },
  { date: '2031-05-04', name: 'みどりの日' },
  { date: '2031-05-05', name: 'こどもの日' },
  { date: '2031-05-06', name: '振替休日（みどりの日）' },
  { date: '2031-07-21', name: '海の日' },
  { date: '2031-08-11', name: '山の日' },
  { date: '2031-09-15', name: '敬老の日' },
  { date: '2031-09-23', name: '秋分の日' },
  { date: '2031-10-13', name: 'スポーツの日' },
  { date: '2031-11-03', name: '文化の日' },
  { date: '2031-11-23', name: '勤労感謝の日' },
  { date: '2031-11-24', name: '振替休日（勤労感謝の日）' },
  // 2032年
  { date: '2032-01-01', name: '元日' },
  { date: '2032-01-12', name: '成人の日' },
  { date: '2032-02-11', name: '建国記念の日' },
  { date: '2032-02-23', name: '天皇誕生日' },
  { date: '2032-03-20', name: '春分の日' },
  { date: '2032-04-29', name: '昭和の日' },
  { date: '2032-05-03', name: '憲法記念日' },
  { date: '2032-05-04', name: 'みどりの日' },
  { date: '2032-05-05', name: 'こどもの日' },
  { date: '2032-07-19', name: '海の日' },
  { date: '2032-08-11', name: '山の日' },
  { date: '2032-09-20', name: '敬老の日' },
  { date: '2032-09-21', name: '国民の休日' },
  { date: '2032-09-22', name: '秋分の日' },
  { date: '2032-10-11', name: 'スポーツの日' },
  { date: '2032-11-03', name: '文化の日' },
  { date: '2032-11-23', name: '勤労感謝の日' },
  // 2033年
  { date: '2033-01-01', name: '元日' },
  { date: '2033-01-10', name: '成人の日' },
  { date: '2033-02-11', name: '建国記念の日' },
  { date: '2033-02-23', name: '天皇誕生日' },
  { date: '2033-03-20', name: '春分の日' },
  { date: '2033-03-21', name: '振替休日（春分の日）' },
  { date: '2033-04-29', name: '昭和の日' },
  { date: '2033-05-03', name: '憲法記念日' },
  { date: '2033-05-04', name: 'みどりの日' },
  { date: '2033-05-05', name: 'こどもの日' },
  { date: '2033-07-18', name: '海の日' },
  { date: '2033-08-11', name: '山の日' },
  { date: '2033-09-19', name: '敬老の日' },
  { date: '2033-09-23', name: '秋分の日' },
  { date: '2033-10-10', name: 'スポーツの日' },
  { date: '2033-11-03', name: '文化の日' },
  { date: '2033-11-23', name: '勤労感謝の日' },
  // 2034年
  { date: '2034-01-01', name: '元日' },
  { date: '2034-01-02', name: '振替休日（元日）' },
  { date: '2034-01-09', name: '成人の日' },
  { date: '2034-02-11', name: '建国記念の日' },
  { date: '2034-02-23', name: '天皇誕生日' },
  { date: '2034-03-20', name: '春分の日' },
  { date: '2034-04-29', name: '昭和の日' },
  { date: '2034-05-03', name: '憲法記念日' },
  { date: '2034-05-04', name: 'みどりの日' },
  { date: '2034-05-05', name: 'こどもの日' },
  { date: '2034-07-17', name: '海の日' },
  { date: '2034-08-11', name: '山の日' },
  { date: '2034-09-18', name: '敬老の日' },
  { date: '2034-09-23', name: '秋分の日' },
  { date: '2034-10-09', name: 'スポーツの日' },
  { date: '2034-11-03', name: '文化の日' },
  { date: '2034-11-23', name: '勤労感謝の日' },
  // 2035年
  { date: '2035-01-01', name: '元日' },
  { date: '2035-01-08', name: '成人の日' },
  { date: '2035-02-11', name: '建国記念の日' },
  { date: '2035-02-12', name: '振替休日（建国記念の日）' },
  { date: '2035-02-23', name: '天皇誕生日' },
  { date: '2035-03-21', name: '春分の日' },
  { date: '2035-04-29', name: '昭和の日' },
  { date: '2035-04-30', name: '振替休日（昭和の日）' },
  { date: '2035-05-03', name: '憲法記念日' },
  { date: '2035-05-04', name: 'みどりの日' },
  { date: '2035-05-05', name: 'こどもの日' },
  { date: '2035-07-16', name: '海の日' },
  { date: '2035-08-11', name: '山の日' },
  { date: '2035-09-17', name: '敬老の日' },
  { date: '2035-09-23', name: '秋分の日' },
  { date: '2035-09-24', name: '振替休日（秋分の日）' },
  { date: '2035-10-08', name: 'スポーツの日' },
  { date: '2035-11-03', name: '文化の日' },
  { date: '2035-11-23', name: '勤労感謝の日' },
];
