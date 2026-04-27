'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { PageContent } from '@/components/common/PageContent'
import { EmailTemplateTable } from '@/components/email-templates/EmailTemplateTable'
import { DeleteConfirmDialog } from '@/components/common/DeleteConfirmDialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import MasterPage from '@/components/layout/MasterPage'

interface EmailTemplate {
  id: string
  name: string
  subject: string
  category: 'welcome' | 'feedback' | 'reminder' | 'campaign'
  content: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([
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
{{店舗メールアドレス}}`,
      isActive: true,
      createdAt: new Date('2025-01-10'),
      updatedAt: new Date('2025-01-10'),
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
担当トレーナー：{{スタッフ名}}

持ち物：
・動きやすい服装
・タオル
・水分補給用の飲み物

ご不明な点がございましたら、お気軽にお問い合わせください。

{{店舗名}}
{{店舗電話番号}}
{{店舗メールアドレス}}`,
      isActive: true,
      createdAt: new Date('2025-01-05'),
      updatedAt: new Date('2025-01-08'),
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
{{店舗電話番号}}`,
      isActive: true,
      createdAt: new Date('2025-01-15'),
      updatedAt: new Date('2025-01-15'),
    },
    {
      id: '4',
      name: 'キャンペーン告知メール',
      subject: '【{{店舗名}}】期間限定！春のキャンペーンのお知らせ',
      category: 'campaign',
      content: `{{顧客名}} 様

いつも{{店舗名}}をご利用いただき、ありがとうございます。

春の特別キャンペーンのお知らせです！

【キャンペーン内容】
・入会金50%OFF
・体験レッスン無料
・お友達紹介で両方に特典

期間：{{キャンペーン期間}}

この機会にぜひご利用ください。

詳細はこちら：{{キャンペーンURL}}

{{店舗名}}
{{店舗電話番号}}
{{店舗メールアドレス}}`,
      isActive: false,
      createdAt: new Date('2025-02-01'),
      updatedAt: new Date('2025-02-01'),
    },
  ])

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState<EmailTemplate | null>(null)
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false)
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null)

  const handleDelete = (template: EmailTemplate) => {
    setTemplateToDelete(template)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (templateToDelete) {
      setTemplates(templates.filter(t => t.id !== templateToDelete.id))
      setDeleteDialogOpen(false)
      setTemplateToDelete(null)
    }
  }

  const handlePreview = (template: EmailTemplate) => {
    setPreviewTemplate(template)
    setPreviewDialogOpen(true)
  }

  const handleToggleActive = (id: string) => {
    setTemplates(templates.map(t => 
      t.id === id ? { ...t, isActive: !t.isActive } : t
    ))
  }

  return (
    <MasterPage>
      <PageContent>
        <PageHeader 
          title="メールテンプレート管理"
          actionLabel="テンプレート追加"
          actionHref="/email-templates/new"
        />

        {/* テンプレート一覧 */}
        <EmailTemplateTable
          templates={templates}
          onPreview={handlePreview}
          onToggleActive={handleToggleActive}
          onDelete={handleDelete}
        />

        {/* プレビューダイアログ */}
        <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>メールプレビュー</DialogTitle>
              <DialogDescription>
                {previewTemplate?.name}
              </DialogDescription>
            </DialogHeader>
            {previewTemplate && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">件名:</p>
                  <Card>
                    <CardContent className="p-3">
                      <p className="text-sm text-gray-900">
                        {previewTemplate.subject}
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">本文:</p>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-900 whitespace-pre-wrap">
                        {previewTemplate.content}
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-3">
                    <p className="text-xs text-blue-800">
                      ※ {'{{'} と {'}}'}で囲まれた部分は送信時に実際の値に置き換えられます
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setPreviewDialogOpen(false)}>
                閉じる
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* 削除確認ダイアログ */}
        <DeleteConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          title="テンプレートを削除"
          description={`本当に「${templateToDelete?.name}」を削除しますか？この操作は取り消せません。`}
          onConfirm={confirmDelete}
          confirmLabel="削除"
        />
      </PageContent>
    </MasterPage>
  )
}

