'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Cross2Icon } from '@radix-ui/react-icons';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { SessionInfoCard } from './SessionInfoCard';
import {
  BookingFormValues,
  BookingFieldSettings,
  ReservationFormField,
  getFieldDisplayValue,
} from '@/lib/booking-form-schema';
import { BookingSession } from '@/hooks/useBookingSession';

interface BookingConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: BookingFormValues | null;
  session: BookingSession | null;
  reservationFormFields?: ReservationFormField[];
  fieldSettings?: BookingFieldSettings;
  isSubmitting: boolean;
  onConfirm: () => void;
  mainColor?: string | null;
}

/**
 * 予約確認ダイアログコンポーネント
 */
export function BookingConfirmDialog({
  open,
  onOpenChange,
  formData,
  session,
  reservationFormFields,
  fieldSettings,
  isSubmitting,
  onConfirm,
  mainColor,
}: BookingConfirmDialogProps) {
  const buttonColor = mainColor || '#000000';

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-black/80 overflow-y-auto',
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          )}
        >
          <div className="flex min-h-full items-center justify-center px-4 pt-4 pb-24">
            <DialogPrimitive.Content
              className={cn(
                'relative z-50 w-full max-w-[90vw] sm:max-w-lg border bg-white p-4 sm:p-6 shadow-lg sm:rounded-lg',
                'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
              )}
            >
              <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                <Cross2Icon className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>

              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg">予約内容の確認</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  以下の内容で予約を行います。よろしいですか？
                </DialogDescription>
              </DialogHeader>

              {formData && session && (
                <div className="mt-3">
                  <SessionInfoCard session={session} />

                  <div className="px-3 sm:px-4">
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-xs sm:text-sm">
                      {(fieldSettings?.showName ?? true) && (
                        <>
                          <div className="font-medium text-gray-500">お名前</div>
                          <div className="col-span-2">{String(formData.customerName || '-')}</div>
                        </>
                      )}

                      {fieldSettings?.showNameKana && (
                        <>
                          <div className="font-medium text-gray-500">お名前(カナ)</div>
                          <div className="col-span-2">
                            {String((formData as Record<string, unknown>).customerNameKana || '-')}
                          </div>
                        </>
                      )}

                      {fieldSettings?.showGender && (
                        <>
                          <div className="font-medium text-gray-500">性別</div>
                          <div className="col-span-2">
                            {String((formData as Record<string, unknown>).customerGender || '-')}
                          </div>
                        </>
                      )}

                      {fieldSettings?.showBirthDate && (
                        <>
                          <div className="font-medium text-gray-500">生年月日</div>
                          <div className="col-span-2">
                            {(() => {
                              const fd = formData as Record<string, unknown>;
                              const year = fd.customerBirthYear;
                              const month = fd.customerBirthMonth;
                              const day = fd.customerBirthDay;
                              if (year && month && day) {
                                return `${year}年${month}月${day}日`;
                              }
                              return '-';
                            })()}
                          </div>
                        </>
                      )}

                      {fieldSettings?.showAge && (
                        <>
                          <div className="font-medium text-gray-500">年齢</div>
                          <div className="col-span-2">
                            {(formData as Record<string, unknown>).customerAge != null
                              ? `${(formData as Record<string, unknown>).customerAge}歳`
                              : '-'}
                          </div>
                        </>
                      )}

                      {(fieldSettings?.showPhone ?? true) && (
                        <>
                          <div className="font-medium text-gray-500">電話番号</div>
                          <div className="col-span-2">{String(formData.customerPhone || '-')}</div>
                        </>
                      )}

                      <div className="font-medium text-gray-500">メールアドレス</div>
                      <div className="col-span-2">{String(formData.customerEmail)}</div>

                      {(fieldSettings?.showParticipantCount ?? true) && (
                        <>
                          <div className="font-medium text-gray-500">参加人数</div>
                          <div className="col-span-2">
                            {Number(formData.participantCount ?? 1)}名
                          </div>
                        </>
                      )}

                      {/* 動的フィールドの表示 */}
                      {reservationFormFields?.map((field, index) => {
                        const fieldKey = `customField_${index}`;
                        const value = (formData as Record<string, unknown>)[fieldKey];
                        const displayValue = getFieldDisplayValue(field, value);

                        return (
                          <React.Fragment key={index}>
                            <div className="font-medium text-gray-500">{field.label}</div>
                            <div className="col-span-2">{displayValue}</div>
                          </React.Fragment>
                        );
                      })}

                      {fieldSettings?.showReferralSource && (
                        <>
                          <div className="font-medium text-gray-500">
                            何を見てお申込されましたか？
                          </div>
                          <div className="col-span-2">
                            {(() => {
                              const fd = formData as Record<string, unknown>;
                              const source = String(fd.referralSource || '-');
                              if (source === 'その他' && fd.referralSourceOther) {
                                return `その他: ${String(fd.referralSourceOther)}`;
                              }
                              return source;
                            })()}
                          </div>
                        </>
                      )}

                      {fieldSettings?.showPurpose && (
                        <>
                          <div className="font-medium text-gray-500">目的・期待する効果は？</div>
                          <div className="col-span-2">
                            {(() => {
                              const fd = formData as Record<string, unknown>;
                              const purpose = String(fd.purpose || '-');
                              if (purpose === 'その他' && fd.purposeOther) {
                                return `その他: ${String(fd.purposeOther)}`;
                              }
                              return purpose;
                            })()}
                          </div>
                        </>
                      )}

                      {(fieldSettings?.showNotes ?? true) && (
                        <>
                          <div className="font-medium text-gray-500">備考</div>
                          <div className="col-span-2 whitespace-pre-wrap">
                            {String(formData.notes || '-')}
                          </div>
                        </>
                      )}

                      <div className="font-medium text-gray-500">メールマガジン受け取り</div>
                      <div className="col-span-2">
                        {formData.optIn ? '受け取る' : '受け取らない'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-row gap-2 sm:gap-4 sm:justify-end mt-4">
                <Button
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  disabled={isSubmitting}
                  className="w-full hover:bg-gray-50 text-sm sm:text-base"
                >
                  修正する
                </Button>
                <Button
                  onClick={onConfirm}
                  disabled={isSubmitting}
                  className="w-full text-white hover:opacity-90 text-sm sm:text-base"
                  style={{ backgroundColor: buttonColor }}
                >
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  予約を確定する
                </Button>
              </div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
