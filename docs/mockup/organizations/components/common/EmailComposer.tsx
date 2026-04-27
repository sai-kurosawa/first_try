'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  category: string
  content: string
}

export interface EmailComposerProps {
  templates: EmailTemplate[]
  defaultFrom?: string
  defaultTo?: string
  defaultSubject?: string
  defaultBody?: string
  onSend?: (data: { from: string; to: string; subject: string; body: string }) => void
  onPreview?: (data: { from: string; to: string; subject: string; body: string }) => void
  onCancel?: () => void
}

export const EmailComposer: React.FC<EmailComposerProps> = ({
  templates,
  defaultFrom = '',
  defaultTo = '',
  defaultSubject = '',
  defaultBody = '',
  onSend,
  onPreview,
  onCancel,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('')
  const [from, setFrom] = useState(defaultFrom)
  const [to, setTo] = useState(defaultTo)
  const [subject, setSubject] = useState(defaultSubject)
  const [body, setBody] = useState(defaultBody)

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId)
    const template = templates.find(t => t.id === templateId)
    if (template) {
      setSubject(template.subject)
      setBody(template.content)
    }
  }

  const handleSend = () => {
    if (onSend) {
      onSend({ from, to, subject, body })
    }
  }

  const handlePreview = () => {
    if (onPreview) {
      onPreview({ from, to, subject, body })
    }
  }

  return (
    <div className="flex h-full gap-8">
      {/* 左側: メールテンプレート一覧 */}
      <div className="w-64 flex-shrink-0">
        <div className="mb-2 mt-8">
          <h3 className="text-base font-semibold">メールテンプレート</h3>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[600px] overflow-y-auto">
              <ul className="divide-y">
                {templates.map((template) => (
                  <li key={template.id}>
                    <button
                      type="button"
                      onClick={() => handleTemplateSelect(template.id)}
                      className={cn(
                        "w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors",
                        selectedTemplateId === template.id && "bg-blue-50 border-l-4 border-blue-500"
                      )}
                    >
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {template.name}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 右側: メール作成フォーム */}
      <div className="flex-1">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">メールを作成</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="from">From</Label>
              <Input
                id="from"
                value={from}
                disabled
                placeholder="送信元メールアドレス"
                className="bg-gray-100 cursor-not-allowed"
              />
            </div>

            <div>
              <Label htmlFor="to">To</Label>
              <Input
                id="to"
                value={to}
                disabled
                placeholder="送信先メールアドレス"
                className="bg-gray-100 cursor-not-allowed"
              />
            </div>

            <div>
              <Label htmlFor="subject">件名</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="件名を入力"
              />
            </div>

            <div>
              <Label htmlFor="body">本文</Label>
              <Textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={15}
                placeholder="半角「{」でメール埋め込み変数を入力"
                className="font-mono text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              {onPreview && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePreview}
                >
                  プレビューを表示
                </Button>
              )}
              {onSend && (
                <Button
                  type="button"
                  onClick={handleSend}
                  disabled={!from || !to || !subject || !body}
                >
                  <Send className="h-4 w-4 mr-2" />
                  メールを送信
                </Button>
              )}
              {onCancel && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                >
                  キャンセル
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

