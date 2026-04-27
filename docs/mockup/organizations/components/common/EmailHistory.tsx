'use client'

import * as React from "react"
import { Send, Inbox, Reply } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DetailField } from '@/components/common/DetailField'

export interface EmailHistoryItem {
  id: string
  type: 'sent' | 'received'
  from: string
  to: string
  subject: string
  body: string
  sentAt: Date
}

export interface EmailHistoryProps {
  sentEmails?: EmailHistoryItem[]
  receivedEmails?: EmailHistoryItem[]
  onReply?: (email: EmailHistoryItem) => void
}

export const EmailHistory: React.FC<EmailHistoryProps> = ({
  sentEmails = [],
  receivedEmails = [],
  onReply,
}) => {
  // 送信と受信を時系列でソート
  const allEmails = [...sentEmails, ...receivedEmails].sort((a, b) => 
    b.sentAt.getTime() - a.sentAt.getTime()
  )

  if (allEmails.length === 0) {
    return (
      <div className="text-sm text-gray-500 text-center py-4">
        メール履歴がありません
      </div>
    )
  }

  return (
    <Accordion type="single" collapsible className="w-full">
      {allEmails.map((email) => (
        <AccordionItem key={email.id} value={email.id}>
          <AccordionTrigger className="hover:no-underline">
            <div className="flex items-center gap-3 w-full pr-4">
              <div className="flex-shrink-0">
                {email.type === 'sent' ? (
                  <Badge variant="default" className="bg-blue-500">
                    <Send className="h-3 w-3 mr-1" />
                    送信
                  </Badge>
                ) : (
                  <Badge variant="default" className="bg-green-500">
                    <Inbox className="h-3 w-3 mr-1" />
                    受信
                  </Badge>
                )}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {email.subject}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {email.sentAt.toLocaleDateString('ja-JP', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                  })}
                </div>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-3 pt-2">
              <DetailField label={email.type === 'sent' ? '送信先' : '送信元'}>
                {email.type === 'sent' ? email.to : email.from}
              </DetailField>
              <DetailField label="件名">{email.subject}</DetailField>
              <DetailField label={email.type === 'sent' ? '送信日時' : '受信日時'}>
                {email.sentAt.toLocaleString('ja-JP')}
              </DetailField>
              <div className="mt-2">
                <div className="text-sm font-medium text-gray-700 mb-1">
                  本文
                </div>
                <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded whitespace-pre-wrap">
                  {email.body}
                </div>
              </div>
              {onReply && (
                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={() => onReply(email)}
                    className="flex items-center"
                  >
                    <Reply className="h-4 w-4 mr-2" />
                    返信
                  </Button>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

