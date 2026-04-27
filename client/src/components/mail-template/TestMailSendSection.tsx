'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { useMailTemplateControllerSendTestMail } from '@/api/generated/mail-templates/mail-templates';
import { extractErrorMessage } from '@/lib/error-utils';

interface TestMailSendSectionProps {
  organizationCode: string;
  storeId: string;
  getTitleTemplate: () => string;
  getBodyTemplate: () => string;
}

export function TestMailSendSection({
  organizationCode,
  storeId,
  getTitleTemplate,
  getBodyTemplate,
}: TestMailSendSectionProps) {
  const [recipientEmail, setRecipientEmail] = useState('');

  const sendTestMailMutation = useMailTemplateControllerSendTestMail({
    mutation: {
      onSuccess: () => {
        toast.success('テストメールを送信しました');
      },
      onError: (error) => {
        toast.error(extractErrorMessage(error, 'テストメール送信に失敗しました'));
      },
    },
  });

  const handleSendTestMail = () => {
    if (!recipientEmail) {
      toast.error('メールアドレスを入力してください');
      return;
    }

    const titleTemplate = getTitleTemplate();
    const bodyTemplate = getBodyTemplate();

    if (!titleTemplate || !bodyTemplate) {
      toast.error('件名テンプレートと本文テンプレートを入力してください');
      return;
    }

    if (!storeId) {
      toast.error('店舗が選択されていません');
      return;
    }

    sendTestMailMutation.mutate({
      organizationCode,
      data: {
        titleTemplate,
        bodyTemplate,
        recipientEmail,
        storeId,
      },
    });
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
        テストメール送信
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        現在のテンプレート内容をダミーデータで置換して送信します。店舗・組織情報は実際の値が使われます。
      </p>
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="送信先メールアドレス"
          value={recipientEmail}
          onChange={(e) => setRecipientEmail(e.target.value)}
          disabled={sendTestMailMutation.isPending}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleSendTestMail}
          disabled={sendTestMailMutation.isPending || !recipientEmail}
          className="flex items-center gap-2 whitespace-nowrap"
        >
          <Send className="h-4 w-4" />
          {sendTestMailMutation.isPending ? '送信中...' : 'テスト送信'}
        </Button>
      </div>
    </div>
  );
}
