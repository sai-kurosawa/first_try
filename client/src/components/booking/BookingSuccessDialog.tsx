'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface BookingSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  mainColor?: string | null;
}

/**
 * 予約完了ダイアログコンポーネント
 * 通常は完了ページにリダイレクトするが、フォールバック時に使用
 */
export function BookingSuccessDialog({
  open,
  onOpenChange,
  onClose,
  mainColor,
}: BookingSuccessDialogProps) {
  const buttonColor = mainColor || '#000000';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>予約完了</DialogTitle>
          <DialogDescription>
            予約を受け付けました。確認メールをお送りしましたのでご確認ください。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            onClick={onClose}
            className="w-full text-white hover:opacity-90"
            style={{ backgroundColor: buttonColor }}
          >
            メニュースケジュール一覧へ戻る
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
