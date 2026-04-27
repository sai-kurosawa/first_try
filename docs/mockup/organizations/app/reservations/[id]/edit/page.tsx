'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, X, Mail, Send, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EmailComposer, EmailTemplate } from '@/components/common/EmailComposer'
import { EmailSendConfirmDialog } from '@/components/common/EmailSendConfirmDialog'
import { EmailHistory, EmailHistoryItem } from '@/components/common/EmailHistory'
import { DetailField } from '@/components/common/DetailField'
import { FormArea } from '@/components/common/FormArea'
import { FormPageHeader } from '@/components/common/FormPageHeader'
import { PageContent } from '@/components/common/PageContent'
import { FormInputField, FormSelectField, FormTextareaField } from '@/components/common/FormField'
import MasterPage from '@/components/layout/MasterPage'


interface Reservation {
  id: string
  storeId: string
  storeName: string
  courseId: string
  courseName: string
  slotId: string
  date: string
  startTime: string
  endTime: string
  customerName: string
  customerNameKana: string
  customerEmail: string
  customerPhone: string
  participantCount: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  createdAt: Date
  updatedAt: Date
  notes?: string
}

export default function EditReservationPage() {
  const router = useRouter()
  const params = useParams()
  const reservationId = params.id as string

  const [reservation, setReservation] = useState<Reservation | null>(null)
  const [formData, setFormData] = useState({
    storeId: '',
    courseId: '',
    date: '',
    startTime: '',
    endTime: '',
    customerName: '',
    customerNameKana: '',
    customerEmail: '',
    customerPhone: '',
    participantCount: 1,
    status: 'pending' as Reservation['status'],
    notes: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [emailComposerOpen, setEmailComposerOpen] = useState(false)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [previewEmailData, setPreviewEmailData] = useState<{ from: string; to: string; subject: string; body: string } | null>(null)
  const [sendConfirmDialogOpen, setSendConfirmDialogOpen] = useState(false)
  const [pendingEmailData, setPendingEmailData] = useState<{ from: string; to: string; subject: string; body: string } | null>(null)
  const [replyEmailData, setReplyEmailData] = useState<EmailHistoryItem | null>(null)

  const emailTemplates: EmailTemplate[] = [
    {
      id: '1',
      name: '体験レッスン後フィードバック依頼',
      subject: '【{{店舗名}}】体験レッスンのご感想をお聞かせください',
      category: 'feedback',
      content: `{{顧客名}} 様

本日は{{店舗名}}の体験レッスンにご参加いただき、誠にありがとうございました。

レッスンはいかがでしたでしょうか？
皆様のご意見・ご感想をお聞かせいただけますと幸いです。

簡単なアンケートをご用意しておりますので、ぜひご協力をお願いいたします。
所要時間：約3分

アンケートはこちら：
{{アンケートURL}}

今後ともよろしくお願いいたします。

{{店舗名}}
{{店舗電話番号}}
{{店舗メールアドレス}}`
    },
    {
      id: '2',
      name: '新規会員登録ウェルカムメール',
      subject: '【{{店舗名}}】ご入会ありがとうございます',
      category: 'welcome',
      content: `{{顧客名}} 様

この度は{{店舗名}}にご入会いただき、誠にありがとうございます。

スタッフ一同、心よりお待ちしております。
初回のレッスンは以下の通りです：

予約日時：{{予約日時}}
コース：{{コース名}}

持ち物：
・動きやすい服装
・タオル
・水分補給用の飲み物

ご不明な点がございましたら、お気軽にお問い合わせください。

{{店舗名}}
{{店舗電話番号}}
{{店舗メールアドレス}}`
    },
    {
      id: '3',
      name: 'レッスン前日リマインダー',
      subject: '【{{店舗名}}】明日のレッスンのご案内',
      category: 'reminder',
      content: `{{顧客名}} 様

明日のレッスンのリマインダーをお送りします。

予約日時：{{予約日時}}
コース：{{コース名}}
場所：{{店舗名}}

開始時刻の15分前までにお越しください。

キャンセル・変更をご希望の場合は、前日までにご連絡をお願いいたします。

{{店舗名}}
{{店舗電話番号}}`
    },
  ]

  const stores = [
    { id: '1', name: '本店' },
    { id: '2', name: '新宿店' },
    { id: '3', name: '池袋店' },
  ]

  const courses = [
    { id: '1', name: '初心者向けヨガクラス' },
    { id: '2', name: 'パワーリフティング' },
    { id: '3', name: 'HIIT（高強度インターバルトレーニング）' },
    { id: '4', name: 'ピラティス' },
    { id: '5', name: 'ボクシングフィットネス' },
  ]

  useEffect(() => {
    // モックデータから予約情報を取得
    const mockReservations: Reservation[] = [
      // 本店の予約
      {
        id: '1',
        storeId: '1',
        storeName: '本店',
        courseId: '1',
        courseName: '初心者向けヨガクラス',
        slotId: '1',
        date: '2025-10-15',
        startTime: '10:00',
        endTime: '11:00',
        customerName: '山田 花子',
        customerNameKana: 'ヤマダ ハナコ',
        customerEmail: 'yamada@example.com',
        customerPhone: '090-1234-5678',
        participantCount: 1,
        status: 'confirmed',
        createdAt: new Date('2025-10-10'),
        updatedAt: new Date('2025-10-10'),
        notes: '初回参加の方です'
      },
      {
        id: '2',
        storeId: '1',
        storeName: '本店',
        courseId: '1',
        courseName: '初心者向けヨガクラス',
        slotId: '2',
        date: '2025-10-22',
        startTime: '10:00',
        endTime: '11:00',
        customerName: '田中 美咲',
        customerNameKana: 'タナカ ミサキ',
        customerEmail: 'tanaka@example.com',
        customerPhone: '090-3456-7890',
        participantCount: 2,
        status: 'pending',
        createdAt: new Date('2025-10-20'),
        updatedAt: new Date('2025-10-20'),
        notes: 'お友達と一緒に参加'
      },
      {
        id: '3',
        storeId: '1',
        storeName: '本店',
        courseId: '4',
        courseName: 'ピラティス',
        slotId: '3',
        date: '2025-10-18',
        startTime: '14:00',
        endTime: '14:50',
        customerName: '鈴木 一郎',
        customerNameKana: 'スズキ イチロウ',
        customerEmail: 'suzuki@example.com',
        customerPhone: '090-4567-8901',
        participantCount: 1,
        status: 'cancelled',
        createdAt: new Date('2025-10-12'),
        updatedAt: new Date('2025-10-16'),
      },
      {
        id: '4',
        storeId: '1',
        storeName: '本店',
        courseId: '2',
        courseName: 'パワーリフティング',
        slotId: '4',
        date: '2025-11-05',
        startTime: '18:00',
        endTime: '19:30',
        customerName: '伊藤 健太',
        customerNameKana: 'イトウ ケンタ',
        customerEmail: 'ito@example.com',
        customerPhone: '090-6789-0123',
        participantCount: 1,
        status: 'confirmed',
        createdAt: new Date('2025-11-01'),
        updatedAt: new Date('2025-11-01'),
      },
      // 新宿店の予約
      {
        id: '5',
        storeId: '2',
        storeName: '新宿店',
        courseId: '2',
        courseName: 'パワーリフティング',
        slotId: '6',
        date: '2025-10-20',
        startTime: '19:00',
        endTime: '20:30',
        customerName: '佐藤 太郎',
        customerNameKana: 'サトウ タロウ',
        customerEmail: 'sato@example.com',
        customerPhone: '090-2345-6789',
        participantCount: 1,
        status: 'confirmed',
        createdAt: new Date('2025-10-18'),
        updatedAt: new Date('2025-10-18'),
      },
      {
        id: '6',
        storeId: '2',
        storeName: '新宿店',
        courseId: '4',
        courseName: 'ピラティス',
        slotId: '8',
        date: '2025-11-08',
        startTime: '13:00',
        endTime: '13:50',
        customerName: '中村 優子',
        customerNameKana: 'ナカムラ ユウコ',
        customerEmail: 'nakamura@example.com',
        customerPhone: '090-7890-1234',
        participantCount: 1,
        status: 'confirmed',
        createdAt: new Date('2025-11-05'),
        updatedAt: new Date('2025-11-05'),
      },
      {
        id: '7',
        storeId: '2',
        storeName: '新宿店',
        courseId: '5',
        courseName: 'ボクシングフィットネス',
        slotId: '9',
        date: '2025-11-12',
        startTime: '20:00',
        endTime: '21:00',
        customerName: '小林 慎一',
        customerNameKana: 'コバヤシ シンイチ',
        customerEmail: 'kobayashi@example.com',
        customerPhone: '090-8901-2345',
        participantCount: 1,
        status: 'pending',
        createdAt: new Date('2025-11-10'),
        updatedAt: new Date('2025-11-10'),
      },
      // 池袋店の予約
      {
        id: '8',
        storeId: '3',
        storeName: '池袋店',
        courseId: '1',
        courseName: '初心者向けヨガクラス',
        slotId: '11',
        date: '2025-10-25',
        startTime: '09:00',
        endTime: '10:00',
        customerName: '高橋 さくら',
        customerNameKana: 'タカハシ サクラ',
        customerEmail: 'takahashi@example.com',
        customerPhone: '090-5678-9012',
        participantCount: 1,
        status: 'completed',
        createdAt: new Date('2025-10-20'),
        updatedAt: new Date('2025-10-25'),
      },
      {
        id: '9',
        storeId: '3',
        storeName: '池袋店',
        courseId: '4',
        courseName: 'ピラティス',
        slotId: '12',
        date: '2025-11-15',
        startTime: '15:00',
        endTime: '15:50',
        customerName: '山田 麻衣',
        customerNameKana: 'ヤマダ マイ',
        customerEmail: 'yamada.m@example.com',
        customerPhone: '090-9012-3456',
        participantCount: 1,
        status: 'confirmed',
        createdAt: new Date('2025-11-12'),
        updatedAt: new Date('2025-11-12'),
      },
    ]

    const foundReservation = mockReservations.find(r => r.id === reservationId)
    
    if (foundReservation) {
      setReservation(foundReservation)
      setFormData({
        storeId: foundReservation.storeId,
        courseId: foundReservation.courseId,
        date: foundReservation.date,
        startTime: foundReservation.startTime,
        endTime: foundReservation.endTime,
        customerName: foundReservation.customerName,
        customerNameKana: foundReservation.customerNameKana,
        customerEmail: foundReservation.customerEmail,
        customerPhone: foundReservation.customerPhone,
        participantCount: foundReservation.participantCount,
        status: foundReservation.status,
        notes: foundReservation.notes || ''
      })
    } else {
      router.push('/reservations')
    }
  }, [reservationId, router])

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // エラーをクリア
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.customerName.trim()) {
      newErrors.customerName = '氏名は必須です'
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = 'メールアドレスは必須です'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = '正しいメールアドレスを入力してください'
    }

    if (!formData.date) {
      newErrors.date = '日付は必須です'
    }

    if (!formData.startTime) {
      newErrors.startTime = '開始時間は必須です'
    }

    if (!formData.endTime) {
      newErrors.endTime = '終了時間は必須です'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleEmailSend = (data: { from: string; to: string; subject: string; body: string }) => {
    // 確認ダイアログを表示
    setPendingEmailData(data)
    setSendConfirmDialogOpen(true)
  }

  const confirmEmailSend = () => {
    if (pendingEmailData) {
      // 実際はAPIでメール送信
      console.log('メール送信:', pendingEmailData)
      alert(`${pendingEmailData.to} にメールを送信しました（モック）`)
      setEmailComposerOpen(false)
      setSendConfirmDialogOpen(false)
      setPendingEmailData(null)
    }
  }

  const handleEmailPreview = (data: { from: string; to: string; subject: string; body: string }) => {
    setPreviewEmailData(data)
    setPreviewDialogOpen(true)
  }

  const handleReply = (email: EmailHistoryItem) => {
    // 引用形式で本文を作成
    const quotedBody = `\n\n---\n${email.type === 'sent' ? '送信' : '受信'}日時: ${email.sentAt.toLocaleString('ja-JP')}\n件名: ${email.subject}\n\n${email.body.split('\n').map(line => `> ${line}`).join('\n')}`
    
    // 返信先を設定（送信メールの場合は送信先、受信メールの場合は送信元）
    const replyTo = email.type === 'sent' ? email.to : email.from
    
    // 件名にRe:を追加（まだない場合）
    const replySubject = email.subject.startsWith('Re:') ? email.subject : `Re: ${email.subject}`
    
    setReplyEmailData({
      ...email,
      to: replyTo,
      subject: replySubject,
      body: quotedBody
    })
    setEmailComposerOpen(true)
  }

  const handleEmailComposerOpenChange = (open: boolean) => {
    setEmailComposerOpen(open)
    if (!open) {
      // ダイアログが閉じられたときに返信データをリセット
      setReplyEmailData(null)
    }
  }

  const replaceTemplateVariables = (text: string): string => {
    if (!reservation) return text

    const store = stores.find(s => s.id === formData.storeId)
    const course = courses.find(c => c.id === formData.courseId)

    let result = text
    result = result.replace(/{{店舗名}}/g, store?.name || '')
    result = result.replace(/{{顧客名}}/g, formData.customerName)
    result = result.replace(/{{コース名}}/g, course?.name || '')
    result = result.replace(/{{予約日時}}/g, `${formData.date} ${formData.startTime}`)
    result = result.replace(/{{店舗電話番号}}/g, '03-1234-5678')
    result = result.replace(/{{店舗メールアドレス}}/g, 'info@example.com')
    result = result.replace(/{{アンケートURL}}/g, 'https://example.com/survey/12345')

    return result
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !reservation) return

    setIsLoading(true)

    try {
      // 実際はAPIに保存リクエストを送信
      console.log('予約を更新:', formData)
      alert('予約を更新しました！ (モック)')
      router.push('/reservations')
    } catch (error) {
      console.error('Failed to update reservation:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'default'
      case 'pending':
        return 'secondary'
      case 'cancelled':
        return 'destructive'
      case 'completed':
        return 'outline'
      default:
        return 'secondary'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '予約待ち'
      case 'confirmed':
        return '予約確定'
      case 'cancelled':
        return 'キャンセル'
      case 'completed':
        return '完了'
      default:
        return status
    }
  }

  // モックデータ: 送信履歴
  const getSentEmails = (): EmailHistoryItem[] => {
    if (!reservation) return []
    
    return [
      {
        id: 'sent-1',
        type: 'sent',
        from: 'noreply@fitness-studio.com',
        to: reservation.customerEmail,
        subject: '【本店】体験レッスンのご感想をお聞かせください',
        body: `${reservation.customerName} 様

本日は本店の体験レッスンにご参加いただき、誠にありがとうございました。

レッスンはいかがでしたでしょうか？
皆様のご意見・ご感想をお聞かせいただけますと幸いです。

簡単なアンケートをご用意しておりますので、ぜひご協力をお願いいたします。
所要時間：約3分

アンケートはこちら：
https://example.com/survey/12345

今後ともよろしくお願いいたします。

本店
03-1234-5678
info@example.com`,
        sentAt: new Date('2025-10-15T12:00:00')
      },
      {
        id: 'sent-2',
        type: 'sent',
        from: 'noreply@fitness-studio.com',
        to: reservation.customerEmail,
        subject: '【本店】ご入会ありがとうございます',
        body: `${reservation.customerName} 様

この度は本店にご入会いただき、誠にありがとうございます。

スタッフ一同、心よりお待ちしております。
初回のレッスンは以下の通りです：

予約日時：${reservation.date} ${reservation.startTime}
コース：${reservation.courseName}

持ち物：
・動きやすい服装
・タオル
・水分補給用の飲み物

ご不明な点がございましたら、お気軽にお問い合わせください。

本店
03-1234-5678
info@example.com`,
        sentAt: new Date('2025-10-10T10:00:00')
      }
    ]
  }

  // モックデータ: 受信メッセージ
  const getReceivedEmails = (): EmailHistoryItem[] => {
    if (!reservation) return []
    
    return [
      {
        id: 'received-1',
        type: 'received',
        from: reservation.customerEmail,
        to: 'info@example.com',
        subject: 'レッスンについての質問',
        body: `いつもお世話になっております。

次回のレッスンについて、いくつか質問がございます。

1. 持ち物について、特に必要なものはありますか？
2. 駐車場はありますか？

よろしくお願いいたします。`,
        sentAt: new Date('2025-10-16T14:30:00')
      },
      {
        id: 'received-2',
        type: 'received',
        from: reservation.customerEmail,
        to: 'info@example.com',
        subject: '体験レッスンの感想',
        body: `先日は体験レッスンにご参加いただき、ありがとうございました。

とても楽しく、充実した時間を過ごすことができました。
ぜひ継続して通いたいと思います。

今後ともよろしくお願いいたします。`,
        sentAt: new Date('2025-10-15T18:00:00')
      }
    ]
  }

  if (!reservation) {
    return (
      <MasterPage>
        <Card>
          <CardContent className="text-center py-8">
            <CardDescription>予約情報を読み込み中...</CardDescription>
          </CardContent>
        </Card>
      </MasterPage>
    )
  }

  return (
    <MasterPage>
      <PageContent>
        <FormPageHeader backHref="/reservations" className="mb-8" />
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>予約詳細・編集</CardTitle>
              <CardDescription>
                予約ID: {reservation.id}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* コース情報 */}
                <FormArea title="コース情報">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormSelectField
                      label="店舗"
                      name="storeId"
                      required
                      value={formData.storeId}
                      onChange={(e) => handleInputChange('storeId', e.target.value)}
                      options={[
                        { value: '', label: '店舗を選択' },
                        ...stores.map(store => ({ value: store.id, label: store.name }))
                      ]}
                    />
                    <FormSelectField
                      label="コース"
                      name="courseId"
                      required
                      value={formData.courseId}
                      onChange={(e) => handleInputChange('courseId', e.target.value)}
                      options={[
                        { value: '', label: 'コースを選択' },
                        ...courses.map(course => ({ value: course.id, label: course.name }))
                      ]}
                    />
                  </div>
                </FormArea>

                {/* 日時情報 */}
                <FormArea title="日時情報">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInputField
                      label="開催日"
                      name="date"
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                      error={errors.date}
                    />
                    <FormInputField
                      label="開始時間"
                      name="startTime"
                      type="time"
                      required
                      value={formData.startTime}
                      onChange={(e) => handleInputChange('startTime', e.target.value)}
                      error={errors.startTime}
                    />
                    <FormInputField
                      label="終了時間"
                      name="endTime"
                      type="time"
                      required
                      value={formData.endTime}
                      onChange={(e) => handleInputChange('endTime', e.target.value)}
                      error={errors.endTime}
                    />
                  </div>
                </FormArea>

                {/* 顧客情報 */}
                <FormArea title="顧客情報">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInputField
                      label="氏名"
                      name="customerName"
                      required
                      value={formData.customerName}
                      onChange={(e) => handleInputChange('customerName', e.target.value)}
                      placeholder="山田 花子"
                      error={errors.customerName}
                    />
                    <FormInputField
                      label="フリガナ"
                      name="customerNameKana"
                      value={formData.customerNameKana}
                      onChange={(e) => handleInputChange('customerNameKana', e.target.value)}
                      placeholder="ヤマダ ハナコ"
                    />
                    <FormInputField
                      label="メールアドレス"
                      name="customerEmail"
                      type="email"
                      required
                      value={formData.customerEmail}
                      onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                      placeholder="yamada@example.com"
                      error={errors.customerEmail}
                    />
                    <FormInputField
                      label="電話番号"
                      name="customerPhone"
                      type="tel"
                      value={formData.customerPhone}
                      onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                      placeholder="090-1234-5678"
                    />
                    <FormInputField
                      label="参加人数"
                      name="participantCount"
                      type="number"
                      required
                      value={formData.participantCount.toString()}
                      onChange={(e) => handleInputChange('participantCount', parseInt(e.target.value) || 1)}
                      placeholder="1"
                    />
                  </div>
                </FormArea>

                {/* 予約ステータス */}
                <FormArea title="予約ステータス">
                  <div className="space-y-4">
                    <div className="w-full md:w-64">
                      <FormSelectField
                        label="ステータス"
                        name="status"
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        options={[
                          { value: 'pending', label: '予約待ち' },
                          { value: 'confirmed', label: '予約確定' },
                          { value: 'cancelled', label: 'キャンセル' },
                          { value: 'completed', label: '完了' }
                        ]}
                      />
                      <div className="mt-2">
                        <Badge variant={getStatusBadgeVariant(formData.status)}>
                          {getStatusText(formData.status)}
                        </Badge>
                      </div>
                    </div>

                    <FormTextareaField
                      label="備考"
                      name="notes"
                      rows={4}
                      value={formData.notes || ''}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      placeholder="備考を入力"
                    />
                  </div>
                </FormArea>

                {/* 予約履歴 */}
                <FormArea title="予約履歴">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <DetailField label="予約作成日時">
                          {reservation.createdAt.toLocaleString('ja-JP')}
                        </DetailField>
                        <DetailField label="最終更新日時">
                          {reservation.updatedAt.toLocaleString('ja-JP')}
                        </DetailField>
                      </div>
                    </CardContent>
                  </Card>
                </FormArea>

                {/* メール履歴 */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>メール履歴</CardTitle>
                      <Button
                        type="button"
                        onClick={() => setEmailComposerOpen(true)}
                        className="flex items-center"
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        メール作成
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <EmailHistory
                      sentEmails={getSentEmails()}
                      receivedEmails={getReceivedEmails()}
                      onReply={handleReply}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-end space-x-3">
                      <Link href="/reservations">
                        <Button type="button" variant="outline">
                          <X className="h-4 w-4 mr-2" />
                          キャンセル
                        </Button>
                      </Link>
                      <Button type="submit" disabled={isLoading}>
                        <Save className="h-4 w-4 mr-2" />
                        {isLoading ? '保存中...' : '保存'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </form>
            </CardContent>
          </Card>

          {/* メール作成ダイアログ */}
          <Dialog open={emailComposerOpen} onOpenChange={handleEmailComposerOpenChange}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>メールを作成</DialogTitle>
              </DialogHeader>
              <EmailComposer
                templates={emailTemplates.map(template => ({
                  ...template,
                  subject: replaceTemplateVariables(template.subject),
                  content: replaceTemplateVariables(template.content),
                }))}
                defaultFrom="noreply@fitness-studio.com"
                defaultTo={replyEmailData ? replyEmailData.to : formData.customerEmail}
                defaultSubject={replyEmailData ? replyEmailData.subject : ''}
                defaultBody={replyEmailData ? replyEmailData.body : ''}
                onSend={handleEmailSend}
                onPreview={handleEmailPreview}
                onCancel={() => handleEmailComposerOpenChange(false)}
              />
            </DialogContent>
          </Dialog>

          {/* メールプレビューダイアログ */}
          <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>メールプレビュー</DialogTitle>
                <DialogDescription>
                  {previewEmailData && `送信先: ${previewEmailData.to}`}
                </DialogDescription>
              </DialogHeader>
              {previewEmailData && (
                <Card>
                  <CardContent className="space-y-4 pt-6">
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">件名:</div>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
                        {previewEmailData.subject}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700 mb-1">本文:</div>
                      <div className="text-sm text-gray-900 bg-gray-50 p-4 rounded whitespace-pre-wrap max-h-96 overflow-y-auto">
                        {previewEmailData.body}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                  閉じる
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* メール送信確認ダイアログ */}
          {pendingEmailData && (
            <EmailSendConfirmDialog
              open={sendConfirmDialogOpen}
              onOpenChange={setSendConfirmDialogOpen}
              to={pendingEmailData.to}
              subject={pendingEmailData.subject}
              onConfirm={confirmEmailSend}
            />
          )}
        </div>
      </PageContent>
    </MasterPage>
  )
}

