'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  useReservationControllerFindOne,
  useReservationControllerUpdateStatus,
  useReservationControllerUpdateCustomerStatus,
  useReservationControllerCreateMemo,
  useReservationControllerDeleteMemo,
  useReservationControllerRemove,
  reservationControllerGetMailTemplatePreview,
} from '@/api/generated/reservations/reservations';
import { useCourseControllerFindOne } from '@/api/generated/courses/courses';
import { useMailTemplateControllerFindAll } from '@/api/generated/mail-templates/mail-templates';
import { Select } from '@/components/ui/select';
import { useStore } from '@/hooks/useStores';
import { ReservationResponseDtoStatus } from '@/api/model/reservationResponseDtoStatus';
import { ReservationResponseDtoCustomerStatus } from '@/api/model/reservationResponseDtoCustomerStatus';
import { CustomerStatus } from '@/api/model/customerStatus';
import EmployeeLayout from '@/components/layout/EmployeeLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DetailContainer } from '@/components/common/DetailContainer';
import { DetailSection } from '@/components/common/DetailSection';
import { DetailField } from '@/components/common/DetailField';
import { DetailGrid } from '@/components/common/DetailGrid';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { extractErrorMessage } from '@/lib/error-utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  Mail,
  MessageSquare,
  History,
  Send,
  Plus,
  ArrowLeft,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  Phone,
  Calendar,
  ExternalLink,
  ChevronDown,
  ClipboardList,
  Edit,
} from 'lucide-react';
import { getAdminPath } from '@/lib/routes';
import { customInstance } from '@/lib/axios';
import { formatUTCDateTimeToJST } from '@/lib/timezone-utils';

const calcAge = (birthDate: string): number => {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

const formatDateTimeWithoutSeconds = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString('ja-JP', {
        timeZone: 'Asia/Tokyo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

const formatTimeOnly = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleTimeString('ja-JP', {
        timeZone: 'Asia/Tokyo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '-';

const formatDateOnly = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString('ja-JP', {
        timeZone: 'Asia/Tokyo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
    : '-';

const formatDateWithWeekday = (iso?: string) => {
  if (!iso) return '-';
  const date = new Date(iso);
  // タイムゾーンを考慮して曜日を取得
  const weekdayStr = date.toLocaleDateString('ja-JP', {
    timeZone: 'Asia/Tokyo',
    weekday: 'short',
  });
  const weekday = weekdayStr.replace('曜日', '').replace('曜', '');
  return `${formatDateOnly(iso)}(${weekday})`;
};

const statusLabel = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return '新規';
    case 'COMPLETED':
      return '完了';
    case 'CANCELLED':
      return 'キャンセル（お客様都合）';
    case 'NO_SHOW':
      return 'キャンセル（無断）';
    default:
      return status;
  }
};

const statusBadgeVariant = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return 'default';
    case 'COMPLETED':
      return 'secondary';
    case 'CANCELLED':
      return 'destructive';
    case 'NO_SHOW':
      return 'destructive';
    default:
      return 'outline';
  }
};

const getStatusIcon = (status: ReservationResponseDtoStatus) => {
  switch (status) {
    case 'NEW':
      return Sparkles;
    case 'COMPLETED':
      return CheckCircle2;
    case 'CANCELLED':
      return XCircle;
    case 'NO_SHOW':
      return XCircle;
    default:
      return Clock;
  }
};

const getStatusColorClasses = (status: ReservationResponseDtoStatus, isActive: boolean) => {
  if (isActive) {
    switch (status) {
      case 'NEW':
        return 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/50';
      case 'COMPLETED':
        return 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-500/50';
      case 'CANCELLED':
        return 'bg-red-600 text-white border-red-600 shadow-lg shadow-red-500/50';
      case 'NO_SHOW':
        return 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-500/50';
      default:
        return 'bg-gray-600 text-white border-gray-600';
    }
  } else {
    return 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50';
  }
};

const customerStatusLabel = (status?: ReservationResponseDtoCustomerStatus) => {
  switch (status) {
    case 'ENROLLED':
      return '入会';
    case 'NEW':
      return '未入会';
    case 'ON_LEAVE':
      return '休会';
    case 'WITHDRAWN':
      return '退会';
    case 'BANNED':
      return '出禁';
    default:
      return '-';
  }
};

const getCustomerStatusColorClasses = (status: CustomerStatus, isActive: boolean) => {
  if (isActive) {
    switch (status) {
      case 'ENROLLED':
        return 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-500/50';
      case 'NEW':
        return 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/50';
      case 'ON_LEAVE':
        return 'bg-yellow-600 text-white border-yellow-600 shadow-lg shadow-yellow-500/50';
      case 'WITHDRAWN':
        return 'bg-orange-600 text-white border-orange-600 shadow-lg shadow-orange-500/50';
      case 'BANNED':
        return 'bg-red-600 text-white border-red-600 shadow-lg shadow-red-500/50';
      default:
        return 'bg-gray-600 text-white border-gray-600';
    }
  } else {
    return 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50';
  }
};

export default function ReservationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const organizationCode = params.organizationCode as string;
  const id = params.id as string;

  const [memoContent, setMemoContent] = useState('');
  const [selectedEmailHistory, setSelectedEmailHistory] = useState<{
    title: string;
    content: string;
    toEmail: string;
    sentAt: string;
  } | null>(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [emailTitle, setEmailTitle] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(false);

  // 予約詳細取得
  const {
    data: reservation,
    isLoading,
    error,
    refetch: refetchReservation,
  } = useReservationControllerFindOne(organizationCode, id);

  // 店舗情報取得
  const { data: store } = useStore(organizationCode, reservation?.storeId || '');

  // コース情報取得
  const { data: course } = useCourseControllerFindOne(
    organizationCode,
    reservation?.courseId || '',
    {
      query: {
        enabled: !!reservation?.courseId,
      },
    },
  );

  // メールテンプレート一覧取得
  const { data: mailTemplatesResponse } = useMailTemplateControllerFindAll(
    organizationCode,
    {
      page: 1,
      limit: 100,
      storeId: reservation?.storeId || '',
    },
    {
      query: {
        enabled: !!reservation?.storeId,
      },
    },
  );
  const mailTemplates = mailTemplatesResponse?.items || [];

  // ステータス更新
  const updateStatusMutation = useReservationControllerUpdateStatus({
    mutation: {
      onSuccess: () => {
        toast.success('ステータスを更新しました');
        refetchReservation();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'ステータスの更新に失敗しました'));
      },
    },
  });

  // 顧客ステータス更新
  const updateCustomerStatusMutation = useReservationControllerUpdateCustomerStatus({
    mutation: {
      onSuccess: () => {
        toast.success('入会状態を更新しました');
        refetchReservation();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, '入会状態の更新に失敗しました'));
      },
    },
  });

  // メモ作成
  const createMemoMutation = useReservationControllerCreateMemo({
    mutation: {
      onSuccess: () => {
        toast.success('メモを追加しました');
        setMemoContent('');
        refetchReservation();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'メモの追加に失敗しました'));
      },
    },
  });

  // メモ削除
  const deleteMemoMutation = useReservationControllerDeleteMemo({
    mutation: {
      onSuccess: () => {
        toast.success('メモを削除しました');
        refetchReservation();
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, 'メモの削除に失敗しました'));
      },
    },
  });

  // 予約削除
  const deleteReservationMutation = useReservationControllerRemove({
    mutation: {
      onSuccess: () => {
        toast.success('予約を削除しました');
        router.push(`${getAdminPath(organizationCode)}/reservations`);
      },
      onError: (error: any) => {
        toast.error(extractErrorMessage(error, '予約の削除に失敗しました'));
      },
    },
  });

  if (isLoading)
    return (
      <EmployeeLayout>
        <div className="p-8 text-center">読み込み中...</div>
      </EmployeeLayout>
    );
  if (error || !reservation)
    return (
      <EmployeeLayout>
        <div className="p-8 text-center text-red-500">エラーが発生しました</div>
      </EmployeeLayout>
    );

  const handleStatusChange = (newStatus: ReservationResponseDtoStatus) => {
    updateStatusMutation.mutate({
      organizationCode,
      id,
      data: { status: newStatus },
    });
  };

  const handleCustomerStatusChange = (newStatus: CustomerStatus) => {
    updateCustomerStatusMutation.mutate({
      organizationCode,
      id,
      data: { status: newStatus },
    });
  };

  const handleAddMemo = () => {
    if (!memoContent.trim()) return;
    createMemoMutation.mutate({
      organizationCode,
      id,
      data: {
        reservationId: id,
        content: memoContent,
      },
    });
  };

  const handleDeleteMemo = (memoId: string) => {
    if (confirm('このメモを削除しますか？')) {
      deleteMemoMutation.mutate({
        organizationCode,
        id,
        memoId,
      });
    }
  };

  const handleOpenEmailModal = () => {
    setEmailModalOpen(true);
    setSelectedTemplateId('');
    setEmailTitle('');
    setEmailBody('');
  };

  const handleTemplateChange = async (templateId: string) => {
    setSelectedTemplateId(templateId);

    if (!templateId) {
      setEmailTitle('');
      setEmailBody('');
      return;
    }

    try {
      // サーバーサイドAPIから変換済みのタイトルと本文を取得
      const preview = await reservationControllerGetMailTemplatePreview(
        organizationCode,
        id,
        templateId,
      );
      setEmailTitle(preview.title);
      setEmailBody(preview.body);
    } catch (error) {
      toast.error('テンプレートの取得に失敗しました');
      console.error('Failed to get mail template preview:', error);
    }
  };

  const handleSendEmail = async () => {
    if (!emailTitle.trim() || !emailBody.trim()) {
      toast.error('タイトルと本文を入力してください');
      return;
    }
    if (!reservation?.customerEmail) {
      toast.error('顧客のメールアドレスが設定されていません');
      return;
    }

    try {
      await customInstance<void>({
        url: `/${organizationCode}/manage/reservations/${id}/send-email`,
        method: 'POST',
        data: {
          to: reservation.customerEmail,
          title: emailTitle,
          body: emailBody,
          mailTemplateId: selectedTemplateId || undefined,
        },
      });
      toast.success('メールを送信しました');
      setEmailModalOpen(false);
      setSelectedTemplateId('');
      setEmailTitle('');
      setEmailBody('');
      refetchReservation();
    } catch (error) {
      toast.error('メールの送信に失敗しました');
    }
  };

  const handleDeleteReservation = () => {
    if (confirm('この予約を削除しますか？この操作は取り消せません。')) {
      deleteReservationMutation.mutate({
        organizationCode,
        id,
      });
    }
  };

  return (
    <EmployeeLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`${getAdminPath(organizationCode)}/reservations`)}
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 hover:bg-gray-50 border-gray-300"
            >
              <ArrowLeft className="h-4 w-4" />
              一覧に戻る
            </Button>
            <div className="flex items-center gap-3">
              <ClipboardList className="h-6 w-6 text-gray-600" />
              <h1 className="text-2xl font-bold text-gray-900">予約詳細</h1>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href={`${getAdminPath(organizationCode)}/reservations/${id}/edit`}>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                編集
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteReservation}
              disabled={deleteReservationMutation.isPending}
              className="border-red-500 text-red-600 bg-white hover:bg-red-50 hover:border-red-600"
            >
              削除
            </Button>
          </div>
        </div>

        {/* ステータス変更ボタン */}
        <div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(['NEW', 'COMPLETED', 'CANCELLED', 'NO_SHOW'] as ReservationResponseDtoStatus[]).map(
              (status) => {
                const StatusIcon = getStatusIcon(status);
                const isActive = reservation.status === status;
                const colorClasses = getStatusColorClasses(status, isActive);
                return (
                  <Button
                    key={status}
                    variant="outline"
                    onClick={() => handleStatusChange(status)}
                    disabled={updateStatusMutation.isPending || isActive}
                    className={`h-auto py-3 px-3 rounded-lg border-2 transition-all duration-200 ${
                      isActive
                        ? colorClasses + ' cursor-default'
                        : colorClasses + ' hover:scale-105 hover:shadow-md'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1.5 w-full">
                      <StatusIcon className={`h-5 w-5 ${isActive ? '' : 'opacity-70'}`} />
                      <span className="font-semibold text-sm">{statusLabel(status)}</span>
                      {isActive && (
                        <span className="text-[10px] opacity-90 mt-0.5">現在のステータス</span>
                      )}
                    </div>
                  </Button>
                );
              },
            )}
          </div>
        </div>

        {/* 入会状態変更ボタン */}
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2">入会状態</h3>
          <div className="grid grid-cols-5 gap-3">
            {(['ENROLLED', 'NEW', 'ON_LEAVE', 'WITHDRAWN', 'BANNED'] as CustomerStatus[]).map(
              (cs) => {
                const isActive = reservation.customerStatus === cs;
                const colorClasses = getCustomerStatusColorClasses(cs, isActive);
                return (
                  <Button
                    key={cs}
                    variant="outline"
                    onClick={() => handleCustomerStatusChange(cs)}
                    disabled={updateCustomerStatusMutation.isPending || isActive}
                    className={`h-auto py-3 px-3 rounded-lg border-2 transition-all duration-200 ${
                      isActive
                        ? colorClasses + ' cursor-default'
                        : colorClasses + ' hover:scale-105 hover:shadow-md'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1.5 w-full">
                      <span className="font-semibold text-sm">{customerStatusLabel(cs)}</span>
                      {isActive && (
                        <span className="text-[10px] opacity-90 mt-0.5">現在の状態</span>
                      )}
                    </div>
                  </Button>
                );
              },
            )}
          </div>
        </div>

        <DetailContainer className="-mt-4">
          <DetailSection title="" className="border-0 shadow-none">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {reservation.courseName || '-'}
                </h2>
                {store?.code && reservation?.courseId && (
                  <a
                    href={`/${organizationCode}/${store.code}?courseId=${reservation.courseId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 hover:underline text-sm font-medium"
                  >
                    <Calendar className="h-4 w-4" />
                    カレンダー
                  </a>
                )}
                {store?.code && reservation?.id && reservation?.confirmationCode && (
                  <a
                    href={`/${organizationCode}/${store.code}/reservations/${reservation.id}?confirmationCode=${reservation.confirmationCode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 hover:underline text-sm font-medium"
                  >
                    <ExternalLink className="h-4 w-4" />
                    予約確認
                  </a>
                )}
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">
                  {reservation.sessionStartAt && reservation.sessionEndAt ? (
                    <>
                      {formatDateWithWeekday(reservation.sessionStartAt)}{' '}
                      <span className="text-3xl font-bold">
                        {formatTimeOnly(reservation.sessionStartAt)}
                      </span>
                      から{' '}
                      <span className="text-xl font-bold">
                        {formatTimeOnly(reservation.sessionEndAt)}
                      </span>
                      まで
                    </>
                  ) : (
                    '-'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <div>
                  {reservation.nameKana && (
                    <div className="text-base text-gray-500">{reservation.nameKana}</div>
                  )}
                  <div className="text-2xl font-bold text-gray-900">
                    {reservation.customerName ? (
                      <>
                        {reservation.customerName}
                        <span className="text-sm font-normal ml-1">様</span>
                        {(reservation.gender ||
                          reservation.birthDate ||
                          reservation.age != null) && (
                          <span className="text-base font-normal ml-2 text-gray-600">
                            (
                            {[
                              reservation.gender,
                              reservation.age != null
                                ? `${reservation.age}歳`
                                : reservation.birthDate
                                  ? `${calcAge(reservation.birthDate)}歳`
                                  : null,
                            ]
                              .filter(Boolean)
                              .join(' / ')}
                            )
                          </span>
                        )}
                        {reservation.participantCount >= 2 && (
                          <span className="text-lg font-normal ml-2 text-gray-600">
                            [{reservation.participantCount}人]
                          </span>
                        )}
                      </>
                    ) : (
                      '-'
                    )}
                  </div>
                </div>
                {reservation.customerEmail && (
                  <a
                    href={`mailto:${reservation.customerEmail}`}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    {reservation.customerEmail}
                  </a>
                )}
                {reservation.customerPhone && (
                  <a
                    href={`tel:${reservation.customerPhone}`}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    <Phone className="h-4 w-4" />
                    {reservation.customerPhone}
                  </a>
                )}
              </div>
            </div>
          </DetailSection>
          <Card>
            <CardHeader
              className="cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setIsAdditionalInfoOpen(!isAdditionalInfoOpen)}
            >
              <CardTitle className="text-lg flex items-center justify-between">
                追加情報
                <ChevronDown
                  className={`h-5 w-5 transition-transform duration-200 ${
                    isAdditionalInfoOpen ? 'rotate-180' : ''
                  }`}
                />
              </CardTitle>
            </CardHeader>
            {isAdditionalInfoOpen && (
              <CardContent>
                <DetailGrid cols={1} className="md:grid-cols-2">
                  <DetailField label="確認コード">{reservation.confirmationCode}</DetailField>
                  <DetailField label="参加人数">{reservation.participantCount}名</DetailField>
                  {reservation.birthDate && (
                    <DetailField label="生年月日">
                      {new Date(reservation.birthDate).toLocaleDateString('ja-JP', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        timeZone: 'UTC',
                      })}
                    </DetailField>
                  )}
                  {reservation.age != null && (
                    <DetailField label="年齢">{reservation.age}歳</DetailField>
                  )}
                  <DetailField label="予約日時">
                    {formatUTCDateTimeToJST(reservation.createdAt)}
                  </DetailField>
                  {reservation.isOptIn !== undefined && (
                    <DetailField label="マーケティング同意">
                      {reservation.isOptIn ? 'はい' : 'いいえ'}
                    </DetailField>
                  )}
                  {reservation.notes && <DetailField label="備考">{reservation.notes}</DetailField>}
                  {reservation.referralSource && (
                    <DetailField label="何を見てお申込されましたか？">
                      {reservation.referralSource}
                      {reservation.referralSource === 'その他' &&
                        reservation.referralSourceOther && (
                          <>（{reservation.referralSourceOther}）</>
                        )}
                    </DetailField>
                  )}
                  {reservation.purpose && (
                    <DetailField label="目的・期待する効果は？">
                      {reservation.purpose}
                      {reservation.purpose === 'その他' && reservation.purposeOther && (
                        <>（{reservation.purposeOther}）</>
                      )}
                    </DetailField>
                  )}
                  {reservation.selectedOptions &&
                    course?.reservationFormFields &&
                    course.reservationFormFields.map((formField, index) => {
                      const fieldKey = `customField_${index}`;
                      // まずcustomField_形式で探す
                      let value = reservation.selectedOptions?.[fieldKey];
                      // 次にlabelをキーにして探す
                      if (
                        value === undefined &&
                        reservation.selectedOptions?.[formField.label] !== undefined
                      ) {
                        value = reservation.selectedOptions[formField.label];
                      }
                      if (value === undefined || value === null) return null;
                      return (
                        <DetailField key={index} label={formField.label}>
                          {typeof value === 'object' && value !== null
                            ? JSON.stringify(value, null, 2)
                            : Array.isArray(value)
                              ? value.join(', ')
                              : String(value || '-')}
                        </DetailField>
                      );
                    })}
                  {reservation.selectedOptions &&
                    (!course?.reservationFormFields || course.reservationFormFields.length === 0) &&
                    Object.entries(reservation.selectedOptions).map(([key, value]) => (
                      <DetailField key={key} label={key}>
                        {typeof value === 'object' && value !== null
                          ? JSON.stringify(value, null, 2)
                          : String(value || '-')}
                      </DetailField>
                    ))}
                </DetailGrid>
              </CardContent>
            )}
          </Card>
        </DetailContainer>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* メモセクション */}
          <Card className="flex flex-col h-[500px]">
            <CardHeader className="border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-green-600" />
                対応メモ
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4">
              <div className="space-y-4">
                {reservation.memos && reservation.memos.length > 0 ? (
                  reservation.memos.map((memo) => (
                    <div
                      key={memo.id}
                      className="bg-gray-50 p-3 rounded-lg border border-gray-100 relative group"
                    >
                      <div className="flex justify-between items-start mb-1 text-xs text-gray-500">
                        <span>作成者: {memo.createdBy || 'システム'}</span>
                        <div className="flex items-center gap-2">
                          <span>{formatUTCDateTimeToJST(memo.createdAt)}</span>
                          <button
                            onClick={() => handleDeleteMemo(memo.id)}
                            disabled={deleteMemoMutation.isPending}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-100 rounded text-red-600"
                            title="メモを削除"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{memo.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-400 py-8 text-sm">メモはありません</p>
                )}
              </div>
            </CardContent>
            <div className="p-4 border-t bg-gray-50">
              <div className="flex flex-col gap-2">
                <Textarea
                  placeholder="対応メモを入力..."
                  value={memoContent}
                  onChange={(e) => setMemoContent(e.target.value)}
                  className="min-h-[80px] bg-white text-sm"
                />
                <Button
                  size="sm"
                  onClick={handleAddMemo}
                  disabled={createMemoMutation.isPending || !memoContent.trim()}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  メモを追加
                </Button>
              </div>
            </div>
          </Card>

          {/* メール履歴セクション */}
          <Card className="flex flex-col h-[500px]">
            <CardHeader className="border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-5 w-5 text-purple-600" />
                メール送信履歴
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto pt-4">
              <div className="space-y-4">
                {reservation.mailHistories && reservation.mailHistories.length > 0 ? (
                  reservation.mailHistories.map((history) => (
                    <div
                      key={history.id}
                      className="bg-gray-50 p-3 rounded-lg border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() =>
                        setSelectedEmailHistory({
                          title: history.title,
                          content: history.content,
                          toEmail: history.toEmail,
                          sentAt: history.sentAt,
                        })
                      }
                    >
                      <div className="flex justify-between items-start mb-1 text-xs text-gray-500">
                        <span>送信先: {history.toEmail}</span>
                        <span>{formatUTCDateTimeToJST(history.sentAt)}</span>
                      </div>
                      <h4 className="text-sm font-semibold mb-1">{history.title}</h4>
                      <p className="text-sm whitespace-pre-wrap line-clamp-3 text-gray-600">
                        {history.content}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-2 py-8">
                    <Mail className="h-12 w-12 opacity-20" />
                    <p className="text-sm">メール送信履歴はありません</p>
                  </div>
                )}
              </div>
            </CardContent>
            <div className="p-4 border-t bg-gray-50">
              <Button variant="outline" size="sm" onClick={handleOpenEmailModal} className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                メール送信
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* メール履歴プレビューモーダル */}
      <Dialog open={!!selectedEmailHistory} onOpenChange={() => setSelectedEmailHistory(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>メールプレビュー</DialogTitle>
            <DialogDescription>
              {selectedEmailHistory && (
                <>
                  <div className="text-sm text-gray-600 mt-2">
                    <p>送信先: {selectedEmailHistory.toEmail}</p>
                    <p>送信日時: {formatUTCDateTimeToJST(selectedEmailHistory.sentAt)}</p>
                  </div>
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          {selectedEmailHistory && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">件名</h3>
                <p className="text-base text-gray-900">{selectedEmailHistory.title}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">本文</h3>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm whitespace-pre-wrap text-gray-800">
                    {selectedEmailHistory.content}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedEmailHistory(null)}>
              閉じる
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* メール送信モーダル */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>メール送信</DialogTitle>
            <DialogDescription>
              顧客にメールを送信します。テンプレートを選択するか、手動で入力してください。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                メールテンプレート
              </label>
              <Select
                value={selectedTemplateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="w-full"
              >
                <option value="">テンプレートを選択（手動入力）</option>
                {mailTemplates
                  .filter((t) => t.isActive)
                  .map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">送信先</label>
              <Input
                type="email"
                value={reservation?.customerEmail || ''}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                件名 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={emailTitle}
                onChange={(e) => setEmailTitle(e.target.value)}
                placeholder="メールの件名を入力"
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                本文 <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="メールの本文を入力"
                className="w-full min-h-[300px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailModalOpen(false)}>
              キャンセル
            </Button>
            <Button onClick={handleSendEmail} disabled={!emailTitle.trim() || !emailBody.trim()}>
              <Send className="h-4 w-4 mr-2" />
              送信
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </EmployeeLayout>
  );
}
