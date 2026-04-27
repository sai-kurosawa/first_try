'use client';

import * as React from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export interface EmailSendConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  to: string;
  subject: string;
  onConfirm: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
}

export const EmailSendConfirmDialog: React.FC<EmailSendConfirmDialogProps> = ({
  open,
  onOpenChange,
  to,
  subject,
  onConfirm,
  confirmLabel = '送信',
  cancelLabel = 'キャンセル',
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>メールを送信しますか？</DialogTitle>
          <DialogDescription>以下の内容でメールを送信します。</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-4">
          <div>
            <div className="text-sm font-medium text-gray-700">送信先:</div>
            <div className="text-sm text-gray-900">{to}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-700">件名:</div>
            <div className="text-sm text-gray-900">{subject}</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button onClick={onConfirm} className="bg-blue-600 hover:bg-blue-700">
            <Send className="h-4 w-4 mr-2" />
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
