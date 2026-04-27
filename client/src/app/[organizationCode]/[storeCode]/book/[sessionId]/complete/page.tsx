'use client';

import * as React from 'react';
import { useState, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatDateTimeRange, formatDateJapanese, formatTime } from '@/lib/date-format-utils';
import {
  generalControllerGetReservation,
  generalControllerGetCourse,
  generalControllerCancelReservation,
} from '@/api/generated/general/general';
import { PublicReservationResponseDto, PublicCourseResponseDto } from '@/api/model';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, CheckCircle, ChevronLeft } from 'lucide-react';
import { PublicStoreHeader } from '@/components/stores/PublicStoreHeader';
import { PublicStoreFooter } from '@/components/stores/PublicStoreFooter';
import { StoreTracking } from '@/components/stores/StoreTracking';
import { DangerousScript } from '@/components/stores/DangerousScript';
import { usePublicStore } from '@/hooks/usePublicStore';
import { useConversionTracking } from '@/hooks/useConversionTracking';
import { LoadingSpinner } from '@/components/public/LoadingSpinner';
import { ErrorDisplay } from '@/components/public/ErrorDisplay';

export default function BookingCompletePage({
  params,
}: {
  params: { organizationCode: string; storeCode: string; sessionId: string };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    store,
    loading: storeLoading,
    error: storeError,
  } = usePublicStore(params.organizationCode, params.storeCode);
  const [reservation, setReservation] = useState<PublicReservationResponseDto | null>(null);
  const [reservationLoading, setReservationLoading] = useState(true);
  const [reservationError, setReservationError] = useState<string | null>(null);
  const [course, setCourse] = useState<PublicCourseResponseDto | null>(null);
  const [courseLoading, setCourseLoading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  useConversionTracking({
    store,
    reservation,
    course,
    isReady: !storeLoading && !reservationLoading && !courseLoading,
  });

  useEffect(() => {
    const fetchData = async () => {
      const reservationId = searchParams.get('reservationId');
      const confirmationCode = searchParams.get('confirmationCode');

      if (!reservationId || !confirmationCode) {
        setReservationError('予約情報が見つかりませんでした。');
        setReservationLoading(false);
        return;
      }

      try {
        const reservationData = await generalControllerGetReservation(
          params.organizationCode,
          params.storeCode,
          reservationId,
          { confirmationCode },
        );

        setReservation(reservationData);

        // コース情報を取得
        if (reservationData.courseId) {
          setCourseLoading(true);
          try {
            const courseData = await generalControllerGetCourse(
              params.organizationCode,
              params.storeCode,
              reservationData.courseId,
            );
            setCourse(courseData);
          } catch (err) {
            console.error('Failed to fetch course:', err);
            // コース情報の取得失敗はエラーとしない（キャンセルボタンが表示されないだけ）
          } finally {
            setCourseLoading(false);
          }
        }
      } catch (err) {
        console.error('Failed to fetch reservation:', err);
        setReservationError('予約情報の取得に失敗しました。');
      } finally {
        setReservationLoading(false);
      }
    };

    fetchData();
  }, [params.organizationCode, params.storeCode, searchParams]);

  // ページタイトルを設定
  useEffect(() => {
    const title = store?.siteName || store?.name;
    if (title) {
      document.title = `予約完了 - ${title}`;
    }
  }, [store?.siteName, store?.name]);

  const loading = storeLoading || reservationLoading;
  const error = storeError || reservationError;

  const handleBackToCalendar = () => {
    // 予約したコースを選択状態でカレンダー画面に遷移
    const courseId = (reservation as unknown as { courseId?: string })?.courseId;
    const url = courseId
      ? `/${params.organizationCode}/${params.storeCode}?courseId=${courseId}`
      : `/${params.organizationCode}/${params.storeCode}`;
    router.push(url);
  };

  // キャンセル可能かどうかを判定
  const canCancel = useMemo(() => {
    if (!course || !reservation) return false;

    // キャンセル可能でない場合は表示しない
    if (!course.isCancellable) return false;

    // cancelHoursが設定されている場合、期限をチェック
    if (course.cancelHours !== undefined && course.cancelHours !== null) {
      const now = new Date();
      const sessionStartAt = new Date(reservation.sessionStartAt);
      const cancellationDeadline = new Date(sessionStartAt);
      cancellationDeadline.setHours(cancellationDeadline.getHours() - course.cancelHours);

      // 現在時刻がキャンセル期限を過ぎている場合は表示しない
      if (now > cancellationDeadline) return false;
    }

    // 既にキャンセル済みの場合は表示しない
    if (reservation.status === 'CANCELLED') return false;

    return true;
  }, [course, reservation]);

  // キャンセルできない理由を取得
  const getCancelReason = useMemo(() => {
    if (!reservation) return '予約情報が見つかりません。';
    if (reservation.status === 'CANCELLED') return 'この予約は既にキャンセル済みです。';
    if (!course) return null; // コース情報がない場合は理由なし（サーバー側でチェック）
    if (!course.isCancellable) return 'このコースはキャンセルできません。';
    if (course.cancelHours !== undefined && course.cancelHours !== null) {
      const now = new Date();
      const sessionStartAt = new Date(reservation.sessionStartAt);
      const cancellationDeadline = new Date(sessionStartAt);
      cancellationDeadline.setHours(cancellationDeadline.getHours() - course.cancelHours);
      if (now > cancellationDeadline) {
        return `キャンセル期限（メニュー開始${course.cancelHours}時間前）を過ぎているため、キャンセルできません。`;
      }
    }
    return null;
  }, [course, reservation]);

  const handleCancelClick = () => {
    if (!reservation || !canCancel) return;
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!reservation) return;

    setIsCancelling(true);
    setCancelDialogOpen(false);
    try {
      const confirmationCode = searchParams.get('confirmationCode');
      if (!confirmationCode) {
        alert('確認コードが見つかりませんでした。');
        return;
      }

      await generalControllerCancelReservation(
        params.organizationCode,
        params.storeCode,
        reservation.id,
        { confirmationCode },
      );

      alert('予約をキャンセルしました。');
      // 予約情報を再取得
      const updatedReservation = await generalControllerGetReservation(
        params.organizationCode,
        params.storeCode,
        reservation.id,
        { confirmationCode },
      );
      setReservation(updatedReservation);
    } catch (err: any) {
      console.error('Failed to cancel reservation:', err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        'キャンセルに失敗しました。もう一度お試しください。';
      alert(errorMessage);
    } finally {
      setIsCancelling(false);
    }
  };

  const buttonStyle = {
    backgroundColor: store?.mainColor || '#000000',
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error || !reservation) {
    return (
      <div className="min-h-screen bg-white">
        <StoreTracking store={store} />
        <PublicStoreHeader store={store} />

        <div className="container mx-auto py-8 px-4 max-w-[50rem]">
          <Card className="shadow-none border-0 ring-0">
            <CardContent className="pt-6">
              <div className="text-center text-red-600">
                {error || '予約情報が見つかりませんでした。'}
              </div>
              <div className="mt-6 flex justify-center">
                <Button
                  onClick={handleBackToCalendar}
                  className="text-white hover:opacity-90"
                  style={buttonStyle}
                >
                  カレンダーへ戻る
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <StoreTracking store={store} />
      {store?.conversionScript && <DangerousScript html={store.conversionScript} />}
      <PublicStoreHeader store={store} />

      <div className="container mx-auto py-8 px-4 max-w-[50rem]">
        <div className="max-w-lg mx-auto">
          {/* 戻るボタン */}
          <div className="mb-4">
            <Button
              onClick={handleBackToCalendar}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              戻る
            </Button>
          </div>
          <Card className="shadow-none border-0 ring-0">
            <CardHeader className="flex flex-col items-center space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
              <CardTitle className="text-2xl text-center">予約完了</CardTitle>
              {reservation.status === 'CANCELLED' && (
                <div className="text-center">
                  <div className="text-lg text-red-600 font-bold">キャンセル済みです</div>
                </div>
              )}
              <div className="text-center">
                <div className="text-lg text-red-600 font-bold">
                  {formatDateTimeRange(reservation.sessionStartAt, reservation.sessionEndAt)}
                </div>
              </div>
              <p className="text-sm text-gray-600 text-center">
                {reservation.name || reservation.email} 様、ご予約ありがとうございます
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium text-sm mb-4">予約内容</h3>
                <div className="grid grid-cols-3 gap-y-3 text-sm">
                  {reservation.name && (
                    <>
                      <div className="text-gray-500 font-medium">お名前</div>
                      <div className="col-span-2">{reservation.name} 様</div>
                    </>
                  )}

                  {reservation.nameKana && (
                    <>
                      <div className="text-gray-500 font-medium">お名前(カナ)</div>
                      <div className="col-span-2">{reservation.nameKana}</div>
                    </>
                  )}

                  {reservation.gender && (
                    <>
                      <div className="text-gray-500 font-medium">性別</div>
                      <div className="col-span-2">{reservation.gender}</div>
                    </>
                  )}

                  {reservation.birthDate && (
                    <>
                      <div className="text-gray-500 font-medium">生年月日</div>
                      <div className="col-span-2">
                        {new Date(reservation.birthDate).toLocaleDateString('ja-JP', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          timeZone: 'UTC',
                        })}
                      </div>
                    </>
                  )}

                  <div className="text-gray-500 font-medium">メールアドレス</div>
                  <div className="col-span-2">{reservation.email}</div>

                  {reservation.phone && (
                    <>
                      <div className="text-gray-500 font-medium">電話番号</div>
                      <div className="col-span-2">{reservation.phone}</div>
                    </>
                  )}

                  <div className="text-gray-500 font-medium">店舗</div>
                  <div className="col-span-2">{reservation.storeName}</div>

                  <div className="text-gray-500 font-medium">メニュー</div>
                  <div className="col-span-2">{reservation.courseName}</div>

                  <div className="text-gray-500 font-medium">参加人数</div>
                  <div className="col-span-2">{reservation.participantCount}名</div>

                  {reservation.selectedOptions &&
                    Object.keys(reservation.selectedOptions).length > 0 && (
                      <>
                        {Object.entries(reservation.selectedOptions).map(([key, value]) => (
                          <React.Fragment key={key}>
                            <div className="text-gray-500 font-medium">{key}</div>
                            <div className="col-span-2">
                              {typeof value === 'boolean'
                                ? value
                                  ? '利用する'
                                  : '利用しない'
                                : String(value)}
                            </div>
                          </React.Fragment>
                        ))}
                      </>
                    )}

                  {course?.requirements && (
                    <>
                      <div className="text-gray-500 font-medium">必要事項</div>
                      <div className="col-span-2 whitespace-pre-wrap">{course.requirements}</div>
                    </>
                  )}

                  {course?.itemsToBring && (
                    <>
                      <div className="text-gray-500 font-medium">持ち物</div>
                      <div className="col-span-2 whitespace-pre-wrap">{course.itemsToBring}</div>
                    </>
                  )}

                  {course?.notes && (
                    <>
                      <div className="text-gray-500 font-medium">補足</div>
                      <div className="col-span-2 whitespace-pre-wrap">{course.notes}</div>
                    </>
                  )}

                  {reservation.referralSource && (
                    <>
                      <div className="text-gray-500 font-medium">何を見てお申込されましたか？</div>
                      <div className="col-span-2">
                        {reservation.referralSource}
                        {reservation.referralSource === 'その他' &&
                          reservation.referralSourceOther && (
                            <>（{reservation.referralSourceOther}）</>
                          )}
                      </div>
                    </>
                  )}

                  {reservation.purpose && (
                    <>
                      <div className="text-gray-500 font-medium">目的・期待する効果は？</div>
                      <div className="col-span-2">
                        {reservation.purpose}
                        {reservation.purpose === 'その他' && reservation.purposeOther && (
                          <>（{reservation.purposeOther}）</>
                        )}
                      </div>
                    </>
                  )}

                  {reservation.notes && (
                    <>
                      <div className="text-gray-500 font-medium">備考</div>
                      <div className="col-span-2 whitespace-pre-wrap">{reservation.notes}</div>
                    </>
                  )}

                  <div className="text-gray-500 font-medium">メールマガジン受け取り</div>
                  <div className="col-span-2">
                    {(reservation as unknown as { isOptIn?: boolean }).isOptIn
                      ? '受け取る'
                      : '受け取らない'}
                  </div>

                  <div className="text-gray-500 font-medium">予約確認コード</div>
                  <div className="col-span-2 font-mono text-sm">{reservation.confirmationCode}</div>
                </div>
              </div>

              {/* キャンセルボタン */}
              {canCancel && (
                <div className="text-center">
                  <Button
                    onClick={handleCancelClick}
                    disabled={isCancelling}
                    variant="ghost"
                    className="hover:bg-transparent border-0 shadow-none disabled:opacity-100"
                    style={{
                      color: '#e70c3a',
                    }}
                  >
                    {isCancelling ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        キャンセル中...
                      </>
                    ) : (
                      '予約をキャンセルする'
                    )}
                  </Button>
                </div>
              )}

              <div className="text-sm text-gray-600 space-y-2">
                <p>
                  <span className="font-bold text-[17px]">
                    {formatDateJapanese(reservation.sessionStartAt)}{' '}
                    {formatTime(reservation.sessionStartAt)}~{formatTime(reservation.sessionEndAt)}
                  </span>
                  で予約を受け付けました。確認メールをお送りしましたのでご確認ください。
                </p>
                <p>
                  予約確認コードは、予約の確認やキャンセル時に必要になりますので、大切に保管してください。
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleBackToCalendar}
                className="w-full text-white hover:opacity-90"
                style={buttonStyle}
              >
                カレンダーへ戻る
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      <PublicStoreFooter
        store={store}
        organizationCode={params.organizationCode}
        storeCode={params.storeCode}
      />

      {/* キャンセル確認モーダル */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>予約をキャンセルしますか？</DialogTitle>
            <DialogDescription>
              {getCancelReason ? (
                <div className="text-red-600 font-medium mt-2">{getCancelReason}</div>
              ) : (
                'この操作は取り消せません。予約をキャンセルしてもよろしいですか？'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              閉じる
            </Button>
            <Button
              onClick={handleCancelConfirm}
              disabled={isCancelling || !canCancel}
              className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-100"
            >
              {isCancelling ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  キャンセル中...
                </>
              ) : (
                '予約をキャンセルする'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
