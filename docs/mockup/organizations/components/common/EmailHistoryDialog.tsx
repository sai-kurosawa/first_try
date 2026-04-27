'use client'

import * as React from "react"
import { Send, Inbox } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

export interface EmailHistoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sentEmails?: EmailHistoryItem[]
  receivedEmails?: EmailHistoryItem[]
}

export const EmailHistoryDialog: React.FC<EmailHistoryDialogProps> = ({
  open,
  onOpenChange,
  sentEmails = [],
  receivedEmails = [],
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>メール履歴</DialogTitle>
          <DialogDescription>
            こちらからの送信履歴とお客様からのメッセージを確認できます
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 送信履歴セクション */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Send className="h-4 w-4 mr-2" />
                こちらからのメッセージ送信履歴
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sentEmails.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  送信履歴がありません
                </p>
              ) : (
                <div className="space-y-4">
                  {sentEmails.map((email) => (
                    <Card key={email.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          <DetailField label="送信先">{email.to}</DetailField>
                          <DetailField label="件名">{email.subject}</DetailField>
                          <DetailField label="送信日時">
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
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 受信メッセージセクション */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-base">
                <Inbox className="h-4 w-4 mr-2" />
                お客様からのメッセージ
              </CardTitle>
            </CardHeader>
            <CardContent>
              {receivedEmails.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  受信メッセージがありません
                </p>
              ) : (
                <div className="space-y-4">
                  {receivedEmails.map((email) => (
                    <Card key={email.id} className="border-l-4 border-l-green-500">
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          <DetailField label="送信元">{email.from}</DetailField>
                          <DetailField label="件名">{email.subject}</DetailField>
                          <DetailField label="受信日時">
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
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}

